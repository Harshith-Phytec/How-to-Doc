.. _how-to-transfer-files-between-a-host-pc-and-phytec-board:

========================================================
How to Transfer Files Between a Host PC and PHYTEC Board
========================================================

.. START:section:0:0

.. END:section:0:0

Customer Engineering Guide | Ubuntu Host PC and Embedded Linux Target | PHYTEC board example: phyBOARD-Pollux
=============================================================================================================

UBUNTU HOST → NETWORK / USB → PHYTEC LINUX TARGET
=================================================

.. START:section:0:1

1. Purpose and Scope
====================

.. END:section:0:1

This guide explains how to move application binaries, scripts, configuration files, logs, and test data between an Ubuntu development PC (the Host) and a PHYTEC embedded Linux board (the Target). It covers Secure Copy Protocol (SCP), Secure File Transfer Protocol (SFTP), Secure Shell (SSH), USB mass storage, Trivial File Transfer Protocol (TFTP), and Network File System (NFS). It also explains the networking basics, path syntax, permissions, file verification, and common errors so that the reader can follow the procedure without needing to search for separate command references.

.. START:section:0:2

2. Basic Terms and Transfer Concepts
====================================

.. END:section:0:2

REFERENCE OVERVIEW
------------------

Host PC — Development computer, here Ubuntu Linux Stores source code, compiled files, and tools

Target / Board — PHYTEC embedded computer running Linux Receives files to test or run applications

IP address — Internet Protocol address — Numeric network address identifying a device SSH/SCP/SFTP need the target's reachable address

SSH — Secure Shell — Encrypted remote login and command channel Provides secure terminal access and supports SCP/SFTP

SCP — Secure Copy Protocol — Command-line file copy over SSH Simple one-shot file or directory transfer

SFTP — SSH File Transfer Protocol — Interactive file transfer over SSH Browse remote folders and upload/download

TFTP — Trivial File Transfer Protocol — Simple UDP-based file transfer protocol Useful in controlled LAN/bootloader workflows; no encryption

NFS — Network File System — Network-mounted shared directory Convenient for repeated development and shared files

USB mass storage — Portable flash drive / external storage Offline transfer without network

Checksum — Calculated value used to compare file contents Helps confirm transfer integrity

Transfer direction: Host → Target means upload/copy to the board. Target → Host means download/retrieve from the board. In Linux commands, the source is written first and the destination second.

.. START:section:0:3

3. Before You Transfer: Network and SSH Basics
==============================================

.. END:section:0:3

For network transfers, the Ubuntu PC and target must have network connectivity and the host must know the target IP address. They may be connected through Ethernet, a local switch/router, or a supported USB-Ethernet gadget link. Use the IP address assigned to the specific interface.

.. START:code:0:3:1

.. code-block:: console

   Target$ ip addr show

.. END:code:0:3:1

.. START:code:0:3:2

.. code-block:: console

   Target$ ip route

.. END:code:0:3:2

.. START:code:0:3:3

.. code-block:: console

   Host$ ip addr show

.. END:code:0:3:3

.. START:code:0:3:4

.. code-block:: console

   Host$ ping -c 4 <TARGET_IP>

.. END:code:0:3:4

Expected / note: Replace `<TARGET_IP>` with the board's actual address, for example `192.168.3.11` only if your kit/network uses that address. Ping may be blocked by firewall settings, so a failed ping does not always mean SSH is unavailable.

3.1 Confirm SSH service and login
---------------------------------

.. START:code:0:3:7

.. code-block:: console

   Host$ ssh <USER>@<TARGET_IP>

.. END:code:0:3:7

For some PHYTEC development images, the default account may be `root`; other production images use a non-root user and password/key authentication. Use the account configured for your BSP. First connection may ask you to confirm the SSH host key; verify the board identity before accepting it.

Expected / note: A successful login opens a remote shell and the prompt changes to the target's username/hostname. Exit the remote shell with `exit`.

.. START:section:0:4

4. Transfer Files Using SCP (Secure Copy Protocol)
==================================================

.. END:section:0:4

SCP copies files or folders between computers using SSH encryption and authentication. It is well suited for quick application deployment, log retrieval, and copying one or several known files. PHYTEC BSP documentation describes SCP as a supported host-to-target and target-to-host transfer method.

4.1 Ubuntu Host → PHYTEC Board: one file
----------------------------------------

.. START:code:0:4:2

.. code-block:: console

   Host$ cd ~/project/build

.. END:code:0:4:2

.. START:code:0:4:3

.. code-block:: console

   Host$ scp my_application root@<TARGET_IP>:/home/root/

.. END:code:0:4:3

Expected / note: The file `my_application` is copied to the target directory `/home/root/`. Use the correct login name and target path; `/home/root/` is an example location.

4.2 Copy a file to a chosen destination
---------------------------------------

.. START:code:0:4:6

.. code-block:: console

   Host$ scp ./config.ini root@<TARGET_IP>:/etc/myapp/

.. END:code:0:4:6

Writing to system directories such as `/etc` may require elevated privileges on the target. SCP does not automatically become root after login; upload to a writable location such as `/home/root/` and then move the file using `sudo` or a root shell if appropriate.

4.3 Copy a directory recursively
--------------------------------

.. START:code:0:4:9

.. code-block:: console

   Host$ scp -r ./my_app root@<TARGET_IP>:/home/root/

.. END:code:0:4:9

The `-r` option means recursive: copy the directory and its contents. Use it carefully with large folders.

4.4 PHYTEC Board → Ubuntu Host: retrieve files
----------------------------------------------

.. START:code:0:4:12

.. code-block:: console

   Host$ mkdir -p ~/board_logs

.. END:code:0:4:12

.. START:code:0:4:13

.. code-block:: console

   Host$ scp root@<TARGET_IP>:/home/root/app.log ~/board_logs/

.. END:code:0:4:13

.. START:code:0:4:14

.. code-block:: console

   Host$ scp -r root@<TARGET_IP>:/home/root/test_results/ ~/board_logs/

.. END:code:0:4:14

4.5 SCP command anatomy
-----------------------

.. START:code:0:4:16

.. code-block:: console

   $ scp [OPTIONS] SOURCE DESTINATION

.. END:code:0:4:16

.. START:list:0:4:17

.. LIST_META: {"type": "bullet", "head": "", "items": ["`scp`: starts the secure copy command.", "`-r`: recursively copies a directory.", "`USER@HOST:/REMOTE/PATH`: remote account, target address, and remote file path.", "`~/`: the user's home directory on the system where the path is interpreted.", "`:` separates the remote host specification from its path."]}

- `scp`: starts the secure copy command.
- `-r`: recursively copies a directory.
- `USER@HOST:/REMOTE/PATH`: remote account, target address, and remote file path.
- `~/`: the user's home directory on the system where the path is interpreted.
- `:` separates the remote host specification from its path.

.. END:list:0:4:17

.. START:section:0:5

5. Transfer Files Using SFTP (SSH File Transfer Protocol)
=========================================================

.. END:section:0:5

SFTP is an interactive file-transfer protocol that runs over SSH. Unlike a single SCP command, it opens a session where you can list remote files, change directories, upload, download, rename, and remove files. It is useful when exploring an unfamiliar target folder or transferring several files.

5.1 Start an SFTP session from Ubuntu
-------------------------------------

.. START:code:0:5:2

.. code-block:: console

   Host$ sftp root@<TARGET_IP>

.. END:code:0:5:2

5.2 Common SFTP commands
------------------------

REFERENCE OVERVIEW
------------------

pwd — Show current remote directory

lpwd — Show current local Ubuntu directory

.. START:code:0:5:7

.. code-block:: console

   sftp> ls /home/root  # List files in a remote directory

.. END:code:0:5:7

lls — List files on local PC

.. START:code:0:5:9

.. code-block:: console

   sftp> cd /home/root  # Change remote directory

.. END:code:0:5:9

lcd ~/project/build — Change local PC directory

put my_application — Upload local file to current remote directory

put -r my_app — Upload a directory recursively (client support may vary)

get app.log — Download remote file to current local directory

get -r test_results — Download a remote directory recursively (client support may vary)

rename old.txt new.txt — Rename remote file

mkdir test_folder — Create remote directory

rm old.log — Remove remote file; use caution

exit — Close SFTP session

5.3 SFTP example: upload and download
-------------------------------------

.. START:code:0:5:20

.. code-block:: console

   sftp> lcd ~/project/build

.. END:code:0:5:20

.. START:code:0:5:21

.. code-block:: console

   sftp> cd /home/root

.. END:code:0:5:21

.. START:code:0:5:22

.. code-block:: console

   sftp> put my_application

.. END:code:0:5:22

.. START:code:0:5:23

.. code-block:: console

   sftp> ls

.. END:code:0:5:23

.. START:code:0:5:24

.. code-block:: console

   sftp> get app.log

.. END:code:0:5:24

.. START:code:0:5:25

.. code-block:: console

   sftp> exit

.. END:code:0:5:25

Expected / note: After `put`, the file should appear in the remote directory. After `get`, it should appear in the Ubuntu local directory shown by `lpwd`.

.. START:section:0:6

6. Verify the Transfer and Run an Application
=============================================

.. END:section:0:6

.. START:code:0:6:0

.. code-block:: console

   Target$ ls -lh /home/root/my_application

.. END:code:0:6:0

.. START:code:0:6:1

.. code-block:: console

   Target$ file /home/root/my_application

.. END:code:0:6:1

.. START:code:0:6:2

.. code-block:: console

   Host$ sha256sum my_application

.. END:code:0:6:2

.. START:code:0:6:3

.. code-block:: console

   Target$ sha256sum /home/root/my_application

.. END:code:0:6:3

Compare the SHA-256 checksum strings on both systems. Identical hashes strongly indicate that the file contents match. If the target does not include `sha256sum`, use an available checksum tool or add the package to the BSP.

.. START:code:0:6:5

.. code-block:: console

   Target$ chmod +x /home/root/my_application

.. END:code:0:6:5

.. START:code:0:6:6

.. code-block:: console

   Target$ /home/root/my_application

.. END:code:0:6:6

The `chmod +x` command adds execute permission. Run the application from its intended directory and ensure that it was built for the target's CPU architecture, Linux ABI, and libraries. An Ubuntu x86-64 executable usually will not run directly on an ARM PHYTEC board; cross-compile for the target architecture.

.. START:section:0:7

7. Other Supported File Transfer Methods
========================================

.. END:section:0:7

7.1 USB flash drive / USB mass storage
--------------------------------------

Use a USB flash drive when network transfer is unavailable or when exchanging files offline. The board may automatically mount it, or it may require manual mounting.

.. START:code:0:7:2

.. code-block:: console

   Target$ lsblk

.. END:code:0:7:2

.. START:code:0:7:3

.. code-block:: console

   Target$ mount | grep -E 'sda|usb'

.. END:code:0:7:3

.. START:code:0:7:4

.. code-block:: console

   Target$ cp /home/root/my_application /run/media/sda1/

.. END:code:0:7:4

.. START:code:0:7:5

.. code-block:: console

   Target$ sync

.. END:code:0:7:5

.. START:code:0:7:6

.. code-block:: console

   Target$ umount /run/media/sda1

.. END:code:0:7:6

The mount point `/run/media/sda1` is an example only. Use the actual mount location reported by `mount` or the desktop automounter. `sync` asks Linux to flush pending writes; unmount before unplugging to reduce the risk of data corruption.

7.2 TFTP (Trivial File Transfer Protocol)
-----------------------------------------

TFTP is a lightweight file transfer protocol commonly used on isolated development networks and in bootloader/recovery workflows. It uses UDP and does not encrypt or authenticate file contents, so it should not be exposed to untrusted networks. PHYTEC BSP guides describe setting up a TFTP server on Ubuntu and retrieving files from the target.

Ubuntu host setup (example using tftpd-hpa):

.. START:code:0:7:11

.. code-block:: console

   Host$ sudo apt update

.. END:code:0:7:11

.. START:code:0:7:12

.. code-block:: console

   Host$ sudo apt install tftpd-hpa

.. END:code:0:7:12

.. START:code:0:7:13

.. code-block:: console

   Host$ sudo mkdir -p /var/lib/tftpboot

.. END:code:0:7:13

.. START:code:0:7:14

.. code-block:: console

   Host$ echo 'test file' | sudo tee /var/lib/tftpboot/sample.txt

.. END:code:0:7:14

Check service configuration and ensure the file is in the configured TFTP root. Then, on the target, use a TFTP client if included in the image:

.. START:code:0:7:16

.. code-block:: console

   Target$ tftp -g -r sample.txt <HOST_IP>

.. END:code:0:7:16

Expected / note: TFTP client flags vary between BusyBox and full tftp implementations. Run `tftp --help` on the target. The Host PC IP is used here, not the board IP.

7.3 NFS (Network File System) shared directory
----------------------------------------------

NFS exports a directory from Ubuntu so the target can mount it as a network filesystem. PHYTEC documentation recommends NFS for iterative application development because the host and board can access the same files without repeatedly copying them. Use it only on a trusted development network and restrict export access to the target.

Ubuntu host example (basic development setup):

.. START:code:0:7:21

.. code-block:: console

   Host$ sudo apt update

.. END:code:0:7:21

.. START:code:0:7:22

.. code-block:: console

   Host$ sudo apt install nfs-kernel-server

.. END:code:0:7:22

.. START:code:0:7:23

.. code-block:: console

   Host$ sudo mkdir -p /srv/phytec-share

.. END:code:0:7:23

.. START:code:0:7:24

.. code-block:: console

   Host$ sudo chown nobody:nogroup /srv/phytec-share

.. END:code:0:7:24

Add an export entry in `/etc/exports`, replacing the target network/IP with your actual board address:

.. START:code:0:7:26

.. code-block:: bash

   /srv/phytec-share <TARGET_IP>(rw,sync,no_subtree_check)

.. END:code:0:7:26

.. START:code:0:7:27

.. code-block:: console

   Host$ sudo exportfs -ra

.. END:code:0:7:27

.. START:code:0:7:28

.. code-block:: console

   Host$ sudo systemctl restart nfs-kernel-server

.. END:code:0:7:28

Target mount example (NFS client utilities and kernel support must be present):

.. START:code:0:7:30

.. code-block:: console

   Target# mkdir -p /mnt/hostshare

.. END:code:0:7:30

.. START:code:0:7:31

.. code-block:: console

   Target# mount -t nfs <HOST_IP>:/srv/phytec-share /mnt/hostshare

.. END:code:0:7:31

.. START:code:0:7:32

.. code-block:: console

   Target$ ls /mnt/hostshare

.. END:code:0:7:32

Unmount when finished: `umount /mnt/hostshare`. NFS is a shared filesystem rather than a one-time copy; changes made in the exported directory may be visible to the target according to mount and cache behavior.

.. START:section:0:8

8. Common Problems and Troubleshooting
======================================

.. END:section:0:8

REFERENCE OVERVIEW
------------------

Connection timed out — Wrong IP, network route, board offline, firewall Check `ip addr`, cable/link, target address and route

Connection refused — SSH server not running or port blocked Check SSH service on target and BSP configuration

Permission denied — Wrong username/password/key or remote path permissions Use configured account; upload to home directory first

Host key warning — Target was re-imaged or key changed Verify board identity; only remove/update known-host entry after confirming

No such file or directory — Wrong local/remote path or filename Use `pwd`, `lpwd`, `ls`, and absolute paths

File copied but won't execute — No execute bit, wrong CPU architecture, missing libraries Run `chmod +x`, `file`, `ldd` where supported; rebuild for target

SCP/SFTP not available — Client/server package missing or image configuration differs Check Ubuntu OpenSSH client and target SSH server support

TFTP transfer fails — Server root, client syntax, firewall, UDP port issue Check tftpd-hpa config, file permissions, IP, UDP/69 access

NFS mount fails — NFS package, export, route, version or firewall issue Check `exportfs -v`, service status, target IP restriction, NFS client

USB file missing or corrupt — Wrong mount path or unsafe removal Check `mount`, copy to correct mount point, `sync`, `umount`

.. START:section:0:9

9. Recommended Workflow for Application Development
===================================================

.. END:section:0:9

.. START:list:0:9:0

.. LIST_META: {"type": "bullet", "head": "", "items": ["Build or cross-compile the application on Ubuntu for the target board's CPU architecture and BSP toolchain.", "Confirm the target is reachable; note its IP address and login account.", "Upload the executable and required configuration using SCP or SFTP to a user-writable folder.", "On the target, check file size, type, permissions, and checksum.", "Run the application from the target shell; capture logs and error output.", "Retrieve logs or test results to Ubuntu using SCP/SFTP for analysis and archiving.", "For frequent development iterations, consider a restricted NFS share; for offline work, use USB storage.", "Use SSH-based transfers on normal development networks; avoid insecure TFTP outside isolated, trusted environments."]}

- Build or cross-compile the application on Ubuntu for the target board's CPU architecture and BSP toolchain.
- Confirm the target is reachable; note its IP address and login account.
- Upload the executable and required configuration using SCP or SFTP to a user-writable folder.
- On the target, check file size, type, permissions, and checksum.
- Run the application from the target shell; capture logs and error output.
- Retrieve logs or test results to Ubuntu using SCP/SFTP for analysis and archiving.
- For frequent development iterations, consider a restricted NFS share; for offline work, use USB storage.
- Use SSH-based transfers on normal development networks; avoid insecure TFTP outside isolated, trusted environments.

.. END:list:0:9:0

.. START:section:0:10

10. Glossary and PHYTEC References
==================================

.. END:section:0:10

BSP — Board Support Package: software components, kernel, drivers, bootloader, and configuration adapted for a particular board.

Cross-compilation — building a program on one computer (host) for a different processor/operating environment (target).

Root directory `/` — top of the Linux filesystem tree. Home directory `~` — the current user's default working directory.

File permissions — Linux read (r), write (w), and execute (x) permissions assigned to owner, group, and others.

.. START:list:0:10:4

.. LIST_META: {"type": "bullet", "head": "", "items": ["PHYTEC guide: Copying Files to the Device (phyCORE-AM57x): https://docs.phytec.com/projects/yocto-phycore-am57x/en/latest/bootingessentials/copyingFilesToTheTarget.html", "PHYTEC guide: Copying Files to the Device (phyCORE-i.MX 7): https://docs.phytec.com/projects/yocto-phycore-imx7/en/latest/bootingessentials/copyingFilesToTheTarget.html", "PHYTEC guide: Copying Files to the Device (phyCORE-AM62Ax): https://docs.phytec.com/projects/yocto-phycore-am62ax/en/latest/bootingessentials/copyingFilesToTheTarget.html", "PHYTEC BSP documentation portal: https://docs.phytec.com/latest/"]}

- PHYTEC guide: Copying Files to the Device (phyCORE-AM57x): https://docs.phytec.com/projects/yocto-phycore-am57x/en/latest/bootingessentials/copyingFilesToTheTarget.html
- PHYTEC guide: Copying Files to the Device (phyCORE-i.MX 7): https://docs.phytec.com/projects/yocto-phycore-imx7/en/latest/bootingessentials/copyingFilesToTheTarget.html
- PHYTEC guide: Copying Files to the Device (phyCORE-AM62Ax): https://docs.phytec.com/projects/yocto-phycore-am62ax/en/latest/bootingessentials/copyingFilesToTheTarget.html
- PHYTEC BSP documentation portal: https://docs.phytec.com/latest/

.. END:list:0:10:4

Important security note: Some PHYTEC development images may enable root SSH access or passwordless login for initial bring-up. These are development conveniences, not secure production defaults. Configure user accounts, authentication, network access, and file permissions according to the project's security requirements.
