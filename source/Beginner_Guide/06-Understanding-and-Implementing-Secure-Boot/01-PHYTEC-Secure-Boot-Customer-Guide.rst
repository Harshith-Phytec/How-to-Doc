.. START:section:0:0

.. END:section:0:0

UNDERSTANDING AND IMPLEMENTING SECURE BOOT
==========================================

A Beginner-to-Intermediate Customer Guide

Concepts • Boot verification • Common issues • Safe troubleshooting

.. START:section:0:1

1. What is Secure Boot?
=======================

.. END:section:0:1

Secure Boot is a security feature that checks whether important software components are genuine and have not been changed before the device runs them. It helps prevent unauthorized or modified boot software from starting on an embedded Linux device.

During startup, the processor and boot software check digital signatures or other trusted authentication information. If the image is trusted, startup continues. If verification fails, the device may stop booting, reject the image or enter a recovery path, depending on the processor and its configuration.

1.1 Why is Secure Boot important?
---------------------------------

.. START:list:0:1:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["Helps protect the device against unauthorized bootloader, kernel or firmware changes.", "Helps ensure that only software approved by the product owner is loaded during startup.", "Detects changes to signed boot images.", "Supports a controlled software-release and update process."]}

- Helps protect the device against unauthorized bootloader, kernel or firmware changes.
- Helps ensure that only software approved by the product owner is loaded during startup.
- Detects changes to signed boot images.
- Supports a controlled software-release and update process.

.. END:list:0:1:3

1.2 Important terms in simple language
--------------------------------------

.. START:table:0:1:5

.. csv-table::
   :header: "Term", "Meaning"
   :align: center
   :class: align-center

   "Root of Trust", "The first trusted point used to begin checking the boot process."
   "Private key", "A secret key used by an authorized release process to sign software. It must be protected."
   "Public key", "A corresponding key used by the device to check a signature."
   "Digital signature", "A cryptographic proof that helps confirm the image came from an authorized signer and has not changed."
   "Chain of Trust", "A sequence where each trusted boot stage checks the next stage."
   "Bootloader", "Software that prepares the system and loads the Linux kernel."

.. END:table:0:1:5

For customers: Secure Boot is normally configured by the device manufacturer or system integrator before deployment. It is not usually something an end user needs to enable from the Linux command line.

.. START:section:0:2

2. How Does the Chain of Trust Work?
====================================

.. END:section:0:2

The Chain of Trust is like a series of identity checks. The processor starts with a trusted first stage. After that stage is verified, it checks the next boot component. The process continues through the bootloader and the operating-system components that are covered by the platform's security design.

2.1 Simplified boot sequence
----------------------------

| Processor / Hardware Root of Trust
|         ↓ checks
| First boot stage
|         ↓ checks
| Bootloader (for example, U-Boot)
|         ↓ checks
| Signed kernel / device tree image
|         ↓ starts
| Linux operating system

This is a simplified illustration. The exact boot stages and checks depend on the processor family, board design and BSP release. Not every platform verifies the same components in the same way.

2.2 What happens when verification succeeds?
--------------------------------------------

.. START:list:0:2:5

.. LIST_META: {"type": "bullet", "head": "", "items": ["The device accepts the verified boot component.", "The next stage is loaded and the boot process continues.", "Linux starts after the required boot components have passed their configured checks."]}

- The device accepts the verified boot component.
- The next stage is loaded and the boot process continues.
- Linux starts after the required boot components have passed their configured checks.

.. END:list:0:2:5

2.3 What happens when verification fails?
-----------------------------------------

.. START:list:0:2:7

.. LIST_META: {"type": "bullet", "head": "", "items": ["The device may stop during boot or display an authentication/signature error.", "The bootloader may reject the image or use an approved fallback/recovery mechanism, if configured.", "The device may not reach the Linux login prompt."]}

- The device may stop during boot or display an authentication/signature error.
- The bootloader may reject the image or use an approved fallback/recovery mechanism, if configured.
- The device may not reach the Linux login prompt.

.. END:list:0:2:7

2.4 PHYTEC platform examples
----------------------------

PHYTEC documents different secure-boot methods for different processor families. For example, the phyBOARD-Pollux uses an NXP i.MX 8M Plus processor. PHYTEC's BSP PD24.1.0 release information describes FIT image verification using public keys for this platform. A FIT image can package Linux boot components such as the kernel and device tree so U-Boot can verify their signatures.

PHYTEC also documents a separate TI K3 secure-boot process for AM64x platforms, including hardware key provisioning and signed boot images. The Pollux and AM64x procedures are different and must not be mixed.

Remember: The board model and BSP release determine which secure-boot procedure applies. Always confirm both before using a technical procedure.

.. START:section:0:3

3. Keys and Secure Boot Image Preparation
=========================================

.. END:section:0:3

Secure Boot requires a trusted way to sign software and a matching verification key that the device trusts. The manufacturer or product security team normally manages this process.

3.1 How keys are used
---------------------

.. START:list:0:3:2

.. LIST_META: {"type": "bullet", "head": "", "items": ["The authorized build/release system uses a protected private key to sign the boot image.", "The device has the matching public verification key, or a trusted reference to it, configured according to the SoC design.", "During startup, the boot software checks the image signature.", "If the signature is valid and the key is trusted, boot continues; otherwise the image can be rejected."]}

- The authorized build/release system uses a protected private key to sign the boot image.
- The device has the matching public verification key, or a trusted reference to it, configured according to the SoC design.
- During startup, the boot software checks the image signature.
- If the signature is valid and the key is trusted, boot continues; otherwise the image can be rejected.

.. END:list:0:3:2

3.2 Key-management rules
------------------------

.. START:list:0:3:4

.. LIST_META: {"type": "bullet", "head": "", "items": ["Never share private signing keys with customers or place them in ordinary application folders.", "Never email private keys or upload them to public repositories.", "Use separate development and production keys.", "Keep secure backups and restrict signing access to authorized personnel.", "Record which BSP release, board family and key set were used for each production image."]}

- Never share private signing keys with customers or place them in ordinary application folders.
- Never email private keys or upload them to public repositories.
- Use separate development and production keys.
- Keep secure backups and restrict signing access to authorized personnel.
- Record which BSP release, board family and key set were used for each production image.

.. END:list:0:3:4

3.3 General image preparation workflow
--------------------------------------

.. START:list:0:3:6

.. LIST_META: {"type": "bullet", "head": "", "items": ["Confirm the exact PHYTEC board, processor and BSP release.", "Check the official PHYTEC secure-boot guide for that board and release.", "Prepare the image and signing configuration using the documented Yocto build process.", "Sign the required boot components with the authorized signing process.", "Verify the signed output on the build host before deployment.", "Test boot and recovery on a development board before production rollout."]}

- Confirm the exact PHYTEC board, processor and BSP release.
- Check the official PHYTEC secure-boot guide for that board and release.
- Prepare the image and signing configuration using the documented Yocto build process.
- Sign the required boot components with the authorized signing process.
- Verify the signed output on the build host before deployment.
- Test boot and recovery on a development board before production rollout.

.. END:list:0:3:6

3.4 Pollux example – FIT image verification
-------------------------------------------

For a phyBOARD-Pollux / i.MX 8M Plus system using the PHYTEC BSP release described in the PD24.1.0 release notes, FIT image verification uses public keys. The kernel and device tree are included in a FIT image container, and U-Boot performs the configured signature verification.

If a customer reports a FIT signature error on Pollux, the support team should first confirm the exact BSP release and image package. The public key included in the trusted U-Boot configuration must correspond to the key used to sign the FIT image. A mismatch can cause a validly built image to be rejected.

3.5 Customer expectation
------------------------

Customers should normally receive a signed production image and the approved flashing/update instructions. They should not need to generate keys, edit secure-boot configuration or program one-time hardware fuses.

.. START:section:0:4

4. Common Secure Boot Issues and First-Level Checks
===================================================

.. END:section:0:4

If a device does not boot, collect basic information before changing the boot configuration. Do not repeatedly flash random images or modify security settings. The following checks are intended for first-level customer support and do not require changing OTP/fuse settings.

.. START:table:0:4:1

.. csv-table::
   :header: "Customer symptom", "Possible reason", "Safe first check"
   :align: center
   :class: align-center

   "Board stops during startup", "Boot image is missing, corrupted or not accepted by the boot verification process.", "Record the complete serial-console boot log and note the last successful boot message."
   "FIT/signature verification error (Pollux example)", "Image signed with a different key, image modified after signing, or wrong image/BSP combination.", "Confirm the image filename, BSP release and source of the image. Do not replace keys."
   "Board boots with an older image but not a new image", "New image may be incompatible, incomplete or signed with an untrusted key.", "Re-test only with the known-good image supplied for that exact board and BSP."
   "Secure boot worked before software update", "Update package may not contain the expected signed boot components or may be for another release.", "Confirm the update package version and follow the vendor's approved update procedure."
   "No Linux login prompt", "Boot process may have failed before Linux started, or Linux may have a separate startup issue.", "Capture serial output from power-on; identify whether failure occurs before or after the kernel starts."
   "Device enters recovery or fallback mode", "Primary image may have failed validation or booting.", "Record the recovery message and boot source; contact the product support team."

.. END:table:0:4:1

4.1 Information to collect from the customer
--------------------------------------------

.. START:list:0:4:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["PHYTEC board and SoM model (for example, phyBOARD-Pollux / i.MX 8M Plus).", "BSP release/version and image filename used.", "Whether the board previously booted successfully with Secure Boot enabled.", "Whether the issue started after flashing, updating or changing hardware.", "Complete serial-console log from power-on, including the first error message.", "Whether the approved recovery image or previous known-good image boots."]}

- PHYTEC board and SoM model (for example, phyBOARD-Pollux / i.MX 8M Plus).
- BSP release/version and image filename used.
- Whether the board previously booted successfully with Secure Boot enabled.
- Whether the issue started after flashing, updating or changing hardware.
- Complete serial-console log from power-on, including the first error message.
- Whether the approved recovery image or previous known-good image boots.

.. END:list:0:4:3

4.2 Safe checks on the Linux system (if it boots)
-------------------------------------------------

.. START:code:0:4:5

.. code-block:: console

   $ cat /etc/os-release
   $ uname -a
   $ fw_printenv 2>/dev/null | head

.. END:code:0:4:5

The first two commands identify the Linux image and kernel. The optional fw_printenv command displays U-Boot environment data only if the utility is installed and configured; it is not a Secure Boot status check. Do not change boot variables while troubleshooting unless instructed by the platform-specific procedure.

.. START:section:0:5

5. Recommended Actions, Escalation and Official References
==========================================================

.. END:section:0:5

5.1 What customers should and should not do
-------------------------------------------

.. START:table:0:5:1

.. csv-table::
   :header: "Recommended", "Avoid"
   :align: center
   :class: align-center

   "Use only the signed image and update package supplied for the exact board/BSP release.", "Do not flash images built for a different processor, board or BSP release."
   "Keep a copy of the serial boot log and image version.", "Do not modify U-Boot keys or secure-boot settings to bypass a verification failure."
   "Follow the official PHYTEC flashing and recovery instructions.", "Do not program OTP/eFuses or attempt key provisioning as a first-level troubleshooting step."
   "Contact PHYTEC or the product integrator with the collected details.", "Do not share private signing keys or security credentials."

.. END:table:0:5:1

5.2 When to escalate to engineering
-----------------------------------

.. START:list:0:5:3

.. LIST_META: {"type": "bullet", "head": "", "items": ["Signature verification fails with the correct, approved image.", "The board no longer boots after a security provisioning or firmware update operation.", "The trusted public key or hardware security state is uncertain.", "A recovery image is also rejected.", "The issue requires OTP/eFuse, bootloader key, certificate or signing-pipeline changes."]}

- Signature verification fails with the correct, approved image.
- The board no longer boots after a security provisioning or firmware update operation.
- The trusted public key or hardware security state is uncertain.
- A recovery image is also rejected.
- The issue requires OTP/eFuse, bootloader key, certificate or signing-pipeline changes.

.. END:list:0:5:3

.. START:section:0:6

5.3 Official PHYTEC references
==============================

.. END:section:0:6

Use the reference matching the actual board and BSP release. These procedures are platform-specific:

.. START:list:0:6:1

.. LIST_META: {"type": "bullet", "head": "", "items": ["`PHYTEC – Secure Boot, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.0/secureboot/index.html>`__", "`PHYTEC – OTP Keywriter, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/secureboot/otpkeywriter.html>`__", "`PHYTEC – Signed Image, phyCORE-AM62x / TI K3 example <https://docs.phytec.com/projects/yocto-phycore-am62x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/secureboot/signedimage.html>`__", "`PHYTEC – i.MX 8M Plus BSP PD24.1.0 release information (FIT verification) <https://blog.phytec.com/phycore-i-mx-8m-plus-software-release-bsp-yocto-nxp-imx8mp-pd24-1-0>`__", "`PHYTEC – Secure Boot implementation for phyCORE-i.MX8M Plus <https://phytec.com/blogs/application-notes/secure-boot-implementation-for-phycore-i-mx-8m-plus>`__", "`PHYTEC – SecuriPHY SOM Security Bundle <https://www.phytec.com/product/securiphy-som-security-bundle/>`__"]}

- `PHYTEC – Secure Boot, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd25.2.0/secureboot/index.html>`__
- `PHYTEC – OTP Keywriter, phyCORE-AM64x <https://docs.phytec.com/projects/yocto-phycore-am64x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/secureboot/otpkeywriter.html>`__
- `PHYTEC – Signed Image, phyCORE-AM62x / TI K3 example <https://docs.phytec.com/projects/yocto-phycore-am62x/en/bsp-yocto-ampliphy-am64x-pd24.1.1/secureboot/signedimage.html>`__
- `PHYTEC – i.MX 8M Plus BSP PD24.1.0 release information (FIT verification) <https://blog.phytec.com/phycore-i-mx-8m-plus-software-release-bsp-yocto-nxp-imx8mp-pd24-1-0>`__
- `PHYTEC – Secure Boot implementation for phyCORE-i.MX8M Plus <https://phytec.com/blogs/application-notes/secure-boot-implementation-for-phycore-i-mx-8m-plus>`__
- `PHYTEC – SecuriPHY SOM Security Bundle <https://www.phytec.com/product/securiphy-som-security-bundle/>`__

.. END:list:0:6:1

Support note: This document is designed for customer-facing first-level understanding and troubleshooting. It does not replace the board-specific PHYTEC secure-boot implementation guide. Secure-boot provisioning, key changes and OTP/eFuse operations must be handled by authorized engineering personnel using the exact PHYTEC release procedure.
