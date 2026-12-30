.. _phyboard-nash-i-mx-93-ethos-u65-npu-architecture-ai-acceleration-and-model-deployment:

========================================================================================
phyBOARD-Nash i.MX 93 – Ethos-U65 NPU Architecture, AI Acceleration and Model Deployment
========================================================================================

.. START:section:0:0

.. END:section:0:0

.. START:section:0:1

Run an image classifier on Nash
===============================

.. END:section:0:1

Use a single photograph to compare two ways of running MobileNet on the phyBOARD-Nash i.MX 93. Start with a CPU prediction, compile the model with Arm Vela and repeat the classification through the Ethos-U65 neural processing unit (NPU). Check the predictions before measuring speed.

.. START:image:0:1:1

.. figure:: _images/selection-3.png
   :width: 80%
   :align: center

   Figure 1. One quantized classifier produces two deployment files.

.. END:image:0:1:1

|

Check the kit and software
--------------------------

Confirm that your phyCORE-i.MX 93 module includes the optional Ethos-U65. Check the module part number against the order configuration or ask PHYTEC. The carrier name alone cannot confirm that the accelerator is fitted.

.. START:table:0:1:5

.. csv-table:: Table 1. Requirements for the worked example
   :header: "Item", "What to prepare"
   :align: center
   :class: align-center

   "Target board", "phyBOARD-Nash with an NPU-equipped phyCORE-i.MX 93, approved power supply and a bootable Linux image."
   "Console", "A serial console for boot changes. Use SSH for later steps if the target is reachable."
   "Software", "PHYTEC Yocto with the Ethos-U driver, matching M33 firmware, Vela, TensorFlow Lite examples and the Ethos-U delegate."
   "Test data", "Quantized MobileNet V1, its labels and the example BMP image. This exercise needs no camera or display."

.. END:table:0:1:5

.. START:note:0:1:6

.. note::

   |  The worked example follows PHYTEC PD24.2.2 for phyboard-nash-imx93-1. On another BSP, check its boot procedure, installed tools and firmware before making changes. Run shell commands on Nash unless marked Ubuntu host. Omit the $ prompt.

.. END:note:0:1:6

.. START:section:0:2

How the Ethos-U65 receives a workload
=====================================

.. END:section:0:2

The application runs under Linux on the Cortex-A55. An interpreter processes the model graph. The Ethos-U delegate recognizes operations prepared by Vela and submits the corresponding work to the accelerator through the Linux driver.

.. START:image:0:2:1

.. figure:: _images/selection-12.png
   :width: 80%
   :align: center

   Figure 2. Control path for an inference request on i.MX 93.

.. END:image:0:2:1

|

.. START:table:0:2:3

.. csv-table:: Table 2. Roles in the Linux inference path
   :header: "Component", "Responsibility"
   :align: center
   :class: align-center

   "Cortex-A55", "Loads data, prepares tensors, executes remaining CPU operations and interprets the output scores."
   "remoteproc", "Manages the remote processor and firmware lifecycle. The example stack can start the firmware on demand."
   "RPMsg", "Carries messages between Linux and the remote firmware so the two processors can coordinate work."
   "Cortex-M33", "Runs the firmware that manages requests to the Ethos-U65. A different application using the M33 can conflict with this workflow."
   "Ethos-U65", "Uses its compute units and memory interfaces to execute the compiled command stream for supported graph regions."

.. END:table:0:2:3

Why a compiled file is necessary
--------------------------------

A convolution combines input values with learned weights through repeated multiply-accumulate operations. Vela groups supported operations, plans memory use and embeds accelerator commands in custom TensorFlow Lite operators. Unsupported sections can remain as ordinary CPU operations.

A single delegated node can represent many original layers. Compare the Vela operator report with the runtime profile before interpreting the number of delegated nodes.

.. START:note:0:2:7

.. note::

   |  For this Nash workflow use libethosu_delegate.so. The VX delegate used in the Pollux guide targets a different acceleration stack.

.. END:note:0:2:7

.. START:section:0:3

Check and enable the NPU interface
==================================

.. END:section:0:3

Identify the running board and image. Check for the device before changing the boot configuration. If /dev/ethosu0 already exists, leave the boot settings unchanged and proceed to the runtime checks.

.. START:code:0:3:1

.. code-block:: console

   $ cat /proc/device-tree/model && echo
   $ cat /etc/os-release
   $ uname -r
   $ ls -l /dev/ethosu0

.. END:code:0:3:1

Inspect the PHYTEC boot configuration
-------------------------------------

For PD24.2.2, use a root shell with serial access. Confirm that /boot contains the active boot files and that both overlays below exist. If the boot environment differs, consult the BSP documentation for that release.

.. START:code:0:3:4

.. code-block:: console

   $ ls -l /boot/bootenv.txt
   $ grep '^overlays=' /boot/bootenv.txt
   $ find /boot -name 'imx93-phycore-*.dtbo'

.. END:code:0:3:4

Add the missing overlay names
-----------------------------

If the NPU is absent and these overlays are required, first confirm that no unrelated application needs the M33. Save the current file and keep a recovery copy accessible from the host. Do not overwrite an earlier working backup.

.. START:code:0:3:7

.. code-block:: console

   $ cp -i /boot/bootenv.txt /boot/bootenv.txt.before-npu
   $ vi /boot/bootenv.txt

.. END:code:0:3:7

Append the missing filenames to the existing overlays line, separated by spaces. Keep the other Nash entries. The example below applies when there are no other overlays to retain. Use a single overlays assignment.

.. START:code:0:3:9

.. code-block:: text

   overlays=imx93-phycore-rpmsg.dtbo imx93-phycore-npu.dtbo

.. END:code:0:3:9

.. START:code:0:3:10

.. code-block:: console

   $ grep '^overlays=' /boot/bootenv.txt
   $ sync
   $ reboot

.. END:code:0:3:10

Verify after reboot
-------------------

Reconnect to the console. A device entry indicates that Linux exposes the interface. The first delegated invocation will test firmware communication.

.. START:code:0:3:13

.. code-block:: console

   $ ls -l /dev/ethosu0
   $ dmesg | grep -iE 'ethosu|rpmsg|remoteproc' | tail -30

.. END:code:0:3:13

.. START:section:0:4

Locate the runtime and run on the CPU
=====================================

.. END:section:0:4

Use the same shell for the rest of the test. PHYTEC’s example image places the utilities in a versioned directory. If several directories appear, select the one matching the installed runtime and use its full path.

.. START:code:0:4:1

.. code-block:: console

   $ ls -d /usr/bin/tensorflow-lite-*/examples
   $ command -v vela
   $ vela --version
   $ ls -l /usr/lib/libethosu_delegate.so

.. END:code:0:4:1

Set up a writable work directory
--------------------------------

The wildcard below assumes exactly one matching example directory. Keep the installed examples unchanged. Write compiled files and logs to a fresh directory under your home folder.

.. START:code:0:4:4

.. code-block:: console

   $ cd /usr/bin/tensorflow-lite-*/examples
   $ EX=$(pwd)
   $ CPU="$EX/mobilenet_v1_1.0_224_quant.tflite"
   $ IMG="$EX/grace_hopper.bmp"
   $ LABELS="$EX/labels.txt"
   $ DELEGATE=/usr/lib/libethosu_delegate.so
   $ ls -l "$CPU" "$IMG" "$LABELS" "$EX/label_image"
   $ WORK=$(mktemp -d "$HOME/nash-ai.XXXXXX")
   $ cd "$WORK" && pwd

.. END:code:0:4:4

.. START:note:0:4:5

.. note::

   |  Stop if the directory change or any file check fails. If the example assets are absent, obtain the matching eIQ examples from PHYTEC. The optional benchmark_model binary is checked separately.

.. END:note:0:4:5

Classify the image without the external delegate
------------------------------------------------

The following shell function fixes the image and label file for both tests. The original quantized model runs on the CPU. CPU optimizations such as XNNPACK may appear in the log.

.. START:code:0:4:8

.. code-block:: console

   $ classify() { "$EX/label_image" -i "$IMG" -l "$LABELS" "$@"; }
   $ classify -m "$CPU" > cpu-label.log 2>&1
   $ cat cpu-label.log

.. END:code:0:4:8

Record the leading label, its class index and score. Confirm that the model loaded and returned a plausible ranking. If the CPU run fails, resolve the model and input problem before enabling the delegate.

.. START:section:0:5

Compile the quantized model with Vela
=====================================

.. END:section:0:5

Use the Vela compiler supplied with the reference BSP. The original model stays unchanged. Run the following commands in the work directory and review the compiler summary before using the output.

.. START:code:0:5:1

.. code-block:: console

   $ vela "$CPU" > vela.log 2>&1
   $ cat vela.log
   $ NPU="$WORK/output/mobilenet_v1_1.0_224_quant_vela.tflite"
   $ ls -lh "$CPU" "$NPU"

.. END:code:0:5:1

.. START:table:0:5:2

.. csv-table:: Table 3. How to read the Vela summary
   :header: "Report field", "Interpretation"
   :align: center
   :class: align-center

   "Accelerator configuration", "Expect Ethos_U65_256 in the PHYTEC example. If another target appears, stop and check the compiler configuration."
   "CPU and NPU operators", "Identify how much of the graph was mapped. Operator counts do not measure the percentage of time spent on each processor."
   "SRAM and DRAM usage", "Compare the estimates with the intended memory configuration. Intermediate tensors can require more space than the model file."
   "Estimated inference time", "A compiler estimate is useful for comparing builds. Measure the deployed model to obtain target latency."

.. END:table:0:5:2

Find operations that remain on the CPU
--------------------------------------

Inspect the supported options in the installed Vela version. If --show-cpu-operations is available, run the second command to obtain more information about unmapped operations.

.. START:code:0:5:5

.. code-block:: console

   $ vela --help | grep -E 'cpu-operations|accelerator-config|supported-ops'
   $ vela --show-cpu-operations "$CPU" > placement.log 2>&1
   $ cat placement.log

.. END:code:0:5:5

Decide whether to proceed
-------------------------

If Vela reports no NPU operations, return to the supplied quantized example. If only part of the graph maps, continue with the mixed CPU and NPU result clearly identified. Check the shape, type and parameters of each unsupported operator before changing the model.

.. START:note:0:5:8

.. note::

   |  Keep the original .tflite file for CPU inference. A plain interpreter may reject the Ethos-U custom operators in the compiled file.

.. END:note:0:5:8

.. START:section:0:6

Run the compiled model and verify offload
=========================================

.. END:section:0:6

Use the same photograph and labels as the CPU run. The model path now points to the Vela output and the interpreter loads the Ethos-U delegate. Save both standard output and errors.

.. START:code:0:6:1

.. code-block:: console

   $ classify -m "$NPU" --external_delegate_path="$DELEGATE" > npu-label.log 2>&1
   $ cat npu-label.log
   $ dmesg | grep -iE 'ethosu|rpmsg|remoteproc' | tail -35

.. END:code:0:6:1

.. START:image:0:6:2

.. figure:: _images/selection-60.png
   :width: 80%
   :align: center

   Figure 3. Evidence to collect before reporting an accelerated prediction.

.. END:image:0:6:2

|

.. START:table:0:6:4

.. csv-table:: Table 4. Evidence from the first delegated invocation
   :header: "Check", "What to look for"
   :align: center
   :class: align-center

   "Device and firmware", "The delegate selects the Ethos-U device. On the first run, the kernel may report M33 firmware startup and creation of the Ethos-U RPMsg channel."
   "Graph placement", "Look for the Ethos-U delegate name and at least one delegated partition. A CPU-only delegate message cannot establish accelerator use."
   "Output", "The interpreter returns ranked predictions without a firmware timeout or an unsupported custom operator error."

.. END:table:0:6:4

Compare the results
-------------------

Read both logs together. Compare the leading class and score for the same image. If two classes have nearly equal scores, compare the top few entries. A large or systematic difference warrants a preprocessing check.

.. START:code:0:6:7

.. code-block:: console

   $ tail -n 10 cpu-label.log
   $ tail -n 10 npu-label.log

.. END:code:0:6:7

.. START:note:0:6:8

.. note::

   |  The predicted label should describe the image. Do not treat one correct prediction as a full accuracy evaluation. Use a labeled validation set for that purpose.

.. END:note:0:6:8

.. START:section:0:7

Measure CPU and NPU inference time
==================================

.. END:section:0:7

Use benchmark_model if it is included in your BSP. The label_image test checks predictions on a real input. The benchmark normally uses generated tensors, so its results describe model execution rather than the complete camera or display pipeline.

.. START:code:0:7:1

.. code-block:: console

   $ BENCH="$EX/benchmark_model"
   $ ls -l "$BENCH"
   $ "$BENCH" --help

.. END:code:0:7:1

Run both versions under comparable conditions
---------------------------------------------

Verify that the local tool supports the flags below. Keep one CPU thread, the same warm-up policy and equivalent input shapes. Pause unrelated workloads. Compare the original model on the CPU with its compiled counterpart using the delegate.

.. START:code:0:7:4

.. code-block:: console

   $ bench() { "$BENCH" --num_threads=1 --warmup_runs=5 --num_runs=50 "$@"; }
   $ bench --graph="$CPU" > cpu-time.log 2>&1
   $ bench --graph="$NPU" --external_delegate_path="$DELEGATE" > npu-time.log 2>&1
   $ tail -n 12 cpu-time.log
   $ tail -n 12 npu-time.log

.. END:code:0:7:4

Calculate the speedup
---------------------

Check the units in each log. Divide microseconds by 1,000 to obtain milliseconds. For each configuration, repeat the test at least three times and use the median of the reported average inference times. Record initialization and first inference separately.

.. START:table:0:7:7

.. csv-table:: Table 5. Illustrative calculation using hypothetical timings
   :header: "Metric", "Calculation"
   :align: center
   :class: align-center

   "CPU average", "30,000 µs equals 30 ms."
   "Delegated average", "6,000 µs equals 6 ms."
   "Inference speedup", "30 ms divided by 6 ms gives 5×."
   "Application speedup", "If preprocessing and display add 10 ms in both runs, total latency changes from 40 ms to 16 ms. The application improves by 2.5×."

.. END:table:0:7:7

.. START:note:0:7:8

.. note::

   |  These numbers illustrate the calculation only. Report the actual run counts, compiler version, CPU settings and thermal conditions with any measured results.

.. END:note:0:7:8

.. START:section:0:8

Deploy a custom classifier
==========================

.. END:section:0:8

Start with a trained image classifier and confirm its predictions on the host. Export a quantized TensorFlow Lite model using representative calibration images. Keep a separate evaluation set for checking accuracy after conversion.

.. START:table:0:8:1

.. csv-table:: Table 6. Custom model compatibility checks
   :header: "Property", "Action"
   :align: center
   :class: align-center

   "Tensor data types", "Use a supported integer model. Check intermediate tensors as well as input and output types. Quantized weights alone do not establish full integer execution."
   "Preprocessing", "Match image dimensions, RGB ordering, normalization, scale and zero point to the training pipeline."
   "Graph operators", "Inspect Vela’s report. Check kernel size, strides, padding and tensor shapes when an operator remains on the CPU."
   "Output semantics", "Match output index order to the label file. A detection or embedding model needs its own output parser."

.. END:table:0:8:1

Transfer the test files from Ubuntu
-----------------------------------

Run these commands on the host for an image classifier supported by label_image. Use the actual target account and address. The example filenames represent your own files.

.. START:code:0:8:4

.. code-block:: console

   $ BOARD=user@192.168.1.100
   $ ssh "$BOARD" "mkdir -p nash-custom"
   $ scp classifier.tflite labels.txt test.bmp "$BOARD":nash-custom/

.. END:code:0:8:4

Compile and compare on Nash
---------------------------

In the same target shell, using the same account, switch to the new data. The classify function reads the current IMG and LABELS variables. Use a model-specific runner if the sample program cannot reproduce the required preprocessing.

.. START:code:0:8:7

.. code-block:: console

   $ cd "$HOME/nash-custom"
   $ IMG="$PWD/test.bmp"
   $ LABELS="$PWD/labels.txt"
   $ classify -m classifier.tflite
   $ vela classifier.tflite
   $ classify -m output/classifier_vela.tflite --external_delegate_path="$DELEGATE"

.. END:code:0:8:7

Compare the CPU and delegated predictions on multiple inputs. Save the original model, Vela output, label map, preprocessing settings and Vela report together. Recompile after changing the model or accelerator configuration.

.. START:section:0:9

Troubleshoot and restore the boot settings
==========================================

.. END:section:0:9

Find the earliest failed step before changing the model. If the supplied example works and a custom model fails, compare the two Vela reports and input requirements first.

.. START:table:0:9:1

.. csv-table:: Table 7. Common failures and corrective actions
   :header: "Observation", "Next action"
   :align: center
   :class: align-center

   "No /dev/ethosu0", "Verify the module variant, active boot partition, selected device tree and the two overlays. Inspect the kernel log for probe errors."
   "Firmware timeout", "Review remoteproc and RPMsg logs. Check the required firmware and whether another application owns the M33. Avoid stopping a live remote processor blindly."
   "Unresolved Ethos-U operation", "Confirm that the compiled file uses the Ethos-U delegate. Use the original file for the CPU path."
   "Delegate fails to load", "Check library location, device permissions and matching BSP packages. Avoid combining firmware and libraries from different releases."
   "Small performance gain", "Inspect CPU-only layers, data transfers, input size and startup overhead. Profile separately from the timing runs."

.. END:table:0:9:1

Restore the original boot settings
----------------------------------

Use this only if you created the backup in this procedure and no later boot edits need to be retained. Restore it through the root console. If Linux cannot start, use the board’s recovery procedure to access the boot partition and restore that same file.

.. START:code:0:9:4

.. code-block:: console

   $ ls -l /boot/bootenv.txt.before-npu
   $ cp /boot/bootenv.txt.before-npu /boot/bootenv.txt
   $ sync
   $ reboot

.. END:code:0:9:4

Test evidence
-------------

Retain the board variant, BSP release, overlay selection, Vela summary, predictions and timing logs. This guide describes expected checks. No physical Nash test measurements are included.

References:
-----------

`PHYTEC phyBOARD-Nash <https://www.phytec.eu/en/produkte/development-kits/phyboard-nash/>`_

`PHYTEC i.MX 93 BSP and NPU examples <https://phytec.github.io/doc-bsp-yocto/bsp/imx9/imx91-93/pd24.2.2.html>`_

`NXP Ethos-U migration guide <https://www.nxp.com/docs/en/application-note/AN13854.pdf>`_

`Arm Vela compiler <https://pypi.org/project/ethos-u-vela/>`_

`TensorFlow Lite benchmark tool <https://github.com/tensorflow/tensorflow/tree/master/tensorflow/lite/tools/benchmark>`_
