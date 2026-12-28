.. _phyboard-pollux-i-mx-8m-plus-npu-architecture-ai-acceleration-and-model-deployment:

=====================================================================================
phyBOARD-Pollux i.MX 8M Plus – NPU Architecture, AI Acceleration and Model Deployment
=====================================================================================

.. START:section:0:0

.. END:section:0:0

.. START:section:0:1

What you will run
=================

.. END:section:0:1

Use a quantized MobileNet image classifier to answer two questions. Does the model give a similar prediction when accelerated? How much time does the accelerator save after startup? Run the same model on the CPU first, then request the integrated neural processing unit (NPU) through NXP’s VX delegate.

.. START:image:0:1:1

.. figure:: _images/selection-3.png
   :width: 80%
   :align: center

   Figure 1. phyBOARD-Pollux development kit with phyCORE-i.MX 8M Plus.

.. END:image:0:1:1

|

What you need
-------------

Use a Pollux module equipped with the NPU, a working Linux console and an NXP eIQ image that supports the TensorFlow Lite VX delegate. The worked example uses a still image. A camera, display and the Face Match UI are optional.

.. START:table:0:1:5

.. csv-table:: Table 1. Where each task runs
   :header: "Location", "Task"
   :align: center
   :class: align-center

   "Ubuntu host", "Prepare files or convert a custom model. Copy files over SSH if the target lacks the example data."
   "Pollux target", "Check the runtime, classify the image and measure CPU and delegated inference times."

.. END:table:0:1:5

.. START:note:0:1:6

.. note::

   |  This guide uses the Linux VX delegate workflow. A Face Match image may include a Python runtime without the command-line examples. Check the installed components before continuing.

.. END:note:0:1:6

.. START:section:0:2

How the i.MX 8M Plus runs AI models
===================================

.. END:section:0:2

Training adjusts a model’s weights from examples. Inference uses those weights to produce a result for a new input. Here, MobileNet receives an image tensor and returns a score for each class. A labels file converts the output index into readable text.

.. START:image:0:2:1

.. figure:: _images/selection-12.png
   :width: 80%
   :align: center

   Figure 2. Data flow for one classification on Pollux.

.. END:image:0:2:1

|

.. START:table:0:2:3

.. csv-table:: Table 2. Processor roles in a vision application
   :header: "Block", "Typical work"
   :align: center
   :class: align-center

   "CPU • Cortex-A53", "Runs Linux, the application and the interpreter. Handles input preparation, unsupported operations and output decoding."
   "GPU • GC7000UL", "Renders graphics and can run supported compute workloads. A smooth preview alone tells you little about inference speed."
   "NPU", "Accelerates compatible neural network operations such as convolutions. Supported layers and data types depend on the runtime."
   "Camera ISP", "Processes compatible camera data before the application builds the input tensor. The still-image example bypasses this stage."

.. END:table:0:2:3

How the VX delegate works
-------------------------

NXP eIQ supplies machine learning software for supported processor families. The TensorFlow Lite interpreter loads the .tflite graph. The VX delegate identifies groups of operations it can execute and prepares them for the selected accelerator.

A model can run partly on the CPU. For example, a supported convolution block may run on the NPU while an unsupported output operation remains on the CPU. Switching between the two can add synchronization and memory costs.

Why the first result can take longer
------------------------------------

The first invocation may include graph preparation, memory allocation and accelerator setup. A continuously running camera application can reuse the interpreter. A program that exits after every image pays startup costs repeatedly.

.. START:section:0:3

Check the installed Linux image
===============================

.. END:section:0:3

Run the following on Pollux. The dollar sign marks the prompt. Record the board model, image release and kernel so another engineer can reproduce the test.

.. START:code:0:3:1

.. code-block:: console

   $ cat /proc/device-tree/model && echo
   $ cat /etc/os-release
   $ uname -r
   $ ls -l /dev/galcore

.. END:code:0:3:1

Locate the delegate and example programs
----------------------------------------

Search the target before choosing paths. Several BSPs install examples in a versioned directory outside the normal command search path. Use tools from the same release as the delegate.

.. START:code:0:3:4

.. code-block:: console

   $ find /usr /opt -name 'libvx_delegate.so*' 2>/dev/null
   $ find /usr /opt -name label_image -o -name benchmark_model
   $ find /usr /opt -name 'mobilenet*quant*.tflite' 2>/dev/null
   $ find /usr /opt -name labels.txt -o -name grace_hopper.bmp

.. END:code:0:3:4

.. START:table:0:3:5

.. csv-table:: Table 3. What each component establishes
   :header: "Component", "How to interpret the check"
   :align: center
   :class: align-center

   "/dev/galcore", "A device interface used by the vendor graphics and acceleration stack. Its presence alone does not establish NPU execution."
   "libvx_delegate.so", "The external delegate for this workflow. Check that its dependencies belong to the installed image."
   "label_image", "Classifies an image and prints ranked scores. Verify the local program supports the external delegate option."
   "benchmark_model", "Measures interpreter performance. Some builds omit profiling or external delegate options."

.. END:table:0:3:5

If components are missing
-------------------------

Ask the PHYTEC BSP or AI team for an eIQ-enabled image or matching packages for the exact Pollux release. Request the runtime, VX delegate, example binaries and quantized classification assets together. Avoid copying an isolated library from another BSP.

.. START:note:0:3:8

.. note::

   |  For a target with a different acceleration stack, use that release’s documented backend. The remaining commands assume the NXP Linux VX stack.

.. END:note:0:3:8

.. START:section:0:4

Select and deploy a model
=========================

.. END:section:0:4

The shortest path is to use the quantized MobileNet example and its matching labels and image. To bring your own classifier, verify the model’s input and output conventions before changing the commands.

.. START:table:0:4:1

.. csv-table:: Table 4. Model details to confirm before deployment
   :header: "Property", "Why it matters"
   :align: center
   :class: align-center

   "Input shape", "The example expects one 224 × 224 RGB image. A different model may require a different size, channel order or batch dimension."
   "Data type", "Signed int8 and unsigned uint8 have different ranges. Confirm the preprocessing supported by the test application."
   "Scale and zero point", "These map integer tensor values to real values. Use the model metadata for the correct tensor."
   "Labels", "Output index order must match training. A background class can shift all labels by one position."

.. END:table:0:4:1

Use files already present on Pollux
-----------------------------------

Keep one target shell open. Change to the directory found in the previous step. Replace the example directory below with the actual path. If the binaries and data are separate, use absolute paths for the variables.

.. START:code:0:4:4

.. code-block:: console

   $ cd /usr/bin/tensorflow-lite-2.19.0/examples
   $ LABEL=./label_image
   $ BENCH=./benchmark_model
   $ VX=/usr/lib/libvx_delegate.so
   $ MODEL=mobilenet_v1_1.0_224_quant.tflite
   $ IMAGE=grace_hopper.bmp
   $ LABELS=labels.txt

.. END:code:0:4:4

Alternatively, copy the three assets from Ubuntu
------------------------------------------------

If the programs exist but the data files are missing, open the approved example directory on Ubuntu. Replace the example address and account. Copy only the assets, then set MODEL, IMAGE and LABELS to their absolute target paths. Keep the target shell in the binary directory.

.. START:code:0:4:7

.. code-block:: console

   $ BOARD=user@192.168.1.100
   $ ssh "$BOARD" "mkdir -p /tmp/pollux-ai"
   $ scp mobilenet_v1_1.0_224_quant.tflite labels.txt grace_hopper.bmp "$BOARD":/tmp/pollux-ai/

.. END:code:0:4:7

.. START:note:0:4:8

.. note::

   |  The path and IP address are examples. Files in /tmp may disappear after reboot. Keep the original model and labels together on the host.

.. END:note:0:4:8

.. START:section:0:5

Prepare a custom integer model
==============================

.. END:section:0:5

Skip this optional host procedure when using the supplied quantized MobileNet model. Quantization represents values with lower precision and can reduce memory traffic. A smaller file alone does not guarantee that the VX delegate can execute every layer.

.. START:image:0:5:1

.. figure:: _images/selection-45.png
   :width: 80%
   :align: center

   Figure 3. Full integer conversion on the host and validation on the target.

.. END:image:0:5:1

|

Calibrate with representative images
------------------------------------

In a Python environment with TensorFlow and NumPy, prepare a single-input SavedModel in saved_model/. Save a nonempty batch of representative preprocessed float32 samples in calibration.npy with shape [N, H, W, C]. Match the model’s training normalization. Save this example as convert.py.

.. START:code:0:5:5

.. code-block:: python

   import numpy as np
   import tensorflow as tf
   
   images = np.load("calibration.npy", allow_pickle=False)
   def samples():
       for image in images:
           yield [image[None, ...].astype(np.float32)]
   
   c = tf.lite.TFLiteConverter.from_saved_model("saved_model")
   c.optimizations = [tf.lite.Optimize.DEFAULT]
   c.representative_dataset = samples
   c.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
   c.inference_input_type = tf.int8
   c.inference_output_type = tf.int8
   with open("classifier_int8.tflite", "wb") as out:
       out.write(c.convert())

.. END:code:0:5:5

.. START:code:0:5:6

.. code-block:: console

   $ python3 convert.py

.. END:code:0:5:6

Check the result
----------------

For a per-tensor scale of 0.02 and zero point of −5, integer 20 represents (20 − (−5)) × 0.02 = 0.5. Compare the original and quantized models on held-out samples. If the installed label_image cannot preprocess signed inputs correctly, use a compatible application for this custom model.

.. START:section:0:6

Run the same image on CPU and NPU
=================================

.. END:section:0:6

Return to the Pollux shell with the variables defined earlier. Check the files and the program’s supported options. Stop if a path is missing. Use the supplied MobileNet example for both runs.

.. START:code:0:6:1

.. code-block:: console

   $ ls -l "$LABEL" "$MODEL" "$IMAGE" "$LABELS" "$VX"
   $ "$LABEL" --help

.. END:code:0:6:1

Establish the CPU result
------------------------

Build a reusable shell function to keep the exact input files unchanged. Run it without an external delegate first. Save the label, index and score of the highest-ranked results.

.. START:code:0:6:4

.. code-block:: console

   $ classify() { "$LABEL" -m "$MODEL" -i "$IMAGE" -l "$LABELS" "$@"; }
   $ classify > cpu-label.log 2>&1 && cat cpu-label.log

.. END:code:0:6:4

Request the NPU through the VX delegate
---------------------------------------

On the NXP VX stack, USE_GPU_INFERENCE=0 selects the NPU backend. Passing the external delegate path activates the delegate. Use both settings. If a command fails, open its log before proceeding.

.. START:code:0:6:7

.. code-block:: console

   $ export USE_GPU_INFERENCE=0
   $ classify --external_delegate_path="$VX" > vx-label.log 2>&1
   $ cat vx-label.log

.. END:code:0:6:7

.. START:table:0:6:8

.. csv-table:: Table 5. Interpret the classification logs
   :header: "Evidence", "What to check"
   :align: center
   :class: align-center

   "CPU reference", "The program loads the model and returns plausible labels for the image. XNNPACK is a CPU backend."
   "Delegate initialization", "The log should identify the requested external delegate. Check for failed initialization or fallback warnings."
   "Prediction agreement", "Compare the leading class and nearby scores. Minor changes can alter the order of close predictions. Investigate large differences before timing."

.. END:table:0:6:8

.. START:note:0:6:9

.. note::

   |  The CPU and VX tests use identical image files. A successful delegate load alone does not establish how many model operations ran on the NPU. Use the profiling checks in the next section.

.. END:note:0:6:9

.. START:section:0:7

Benchmark and check delegation
==============================

.. END:section:0:7

Use the same target, model, thread setting and workload for both runs. Avoid running a camera demo or another inference process at the same time. Record the CPU governor and thermal conditions when comparing repeated runs.

.. START:code:0:7:1

.. code-block:: console

   $ ls -l "$BENCH"
   $ "$BENCH" --help
   $ cat /sys/devices/system/cpu/cpufreq/policy0/scaling_governor

.. END:code:0:7:1

Collect steady-state timings
----------------------------

Continue in the same shell. Confirm support for the following flags. The function requests five warm-up invocations and 50 timed invocations. A tool’s minimum-duration settings may increase the actual count. Check the count in each log.

.. START:code:0:7:4

.. code-block:: console

   $ bench() { "$BENCH" --graph="$MODEL" --num_threads=1 --warmup_runs=5 --num_runs=50 "$@"; }
   $ bench > cpu-time.log 2>&1
   $ export USE_GPU_INFERENCE=0
   $ bench --external_delegate_path="$VX" > vx-time.log 2>&1
   $ tail -n 15 cpu-time.log
   $ tail -n 15 vx-time.log

.. END:code:0:7:4

Inspect the execution profile
-----------------------------

If supported, request per-operation profiling in a separate run. Look for delegated partitions and CPU operations that remain. A log mentioning only XNNPACK provides evidence of a CPU path. Keep the complete logs if the delegate name is ambiguous.

.. START:code:0:7:7

.. code-block:: console

   $ bench --external_delegate_path="$VX" --enable_op_profiling=true > profile.log 2>&1
   $ grep -iE 'delegate|partition|fallback|error' profile.log

.. END:code:0:7:7

Know what the timer measures
----------------------------

benchmark_model normally generates its own inputs. These timings describe model invocation and exclude image capture, decoding and display. Use the preceding classification test for same-image agreement. For input-sensitive models, supply the same prepared input tensor in both runs when the tool supports it.

.. START:note:0:7:10

.. note::

   |  If the profile cannot identify the backend, report the result as VX requested, execution unconfirmed. Obtain the BSP-specific accelerator trace before claiming NPU execution.

.. END:note:0:7:10

.. START:section:0:8

Interpret performance and diagnose failures
===========================================

.. END:section:0:8

Use the average inference time after warm-up for steady-state comparisons. Report the first invocation separately. Repeat both tests at least three times, alternate their order and compare the median of the averages.

.. START:table:0:8:1

.. csv-table:: Table 6. Illustrative timing calculation, not measured on Pollux
   :header: "Metric", "Example calculation"
   :align: center
   :class: align-center

   "CPU latency", "25,000 µs divided by 1,000 equals 25 ms."
   "VX latency", "5,000 µs divided by 1,000 equals 5 ms."
   "Speedup", "25 ms divided by 5 ms gives 5× for inference alone."
   "Application latency", "With 15 ms of additional serial work, total time changes from 40 ms to 20 ms. The application improves by 2×."

.. END:table:0:8:1

.. START:table:0:8:2

.. csv-table:: Table 7. Troubleshooting model deployment
   :header: "Symptom", "Action"
   :align: center
   :class: align-center

   "Cannot load delegate", "Check the path, access permissions and shared library dependencies. Use the matching vendor runtime."
   "No NPU partitions", "Check operator support, tensor shapes and quantization. Try the supplied quantized example before debugging a custom model."
   "Different label on CPU", "Check image normalization, RGB order, input type and label indexing using a known image."
   "Slow first invocation", "Separate graph setup from warm timing. Keep the interpreter alive for repeated use."
   "Little speedup", "Inspect CPU fallback and data transfers. A small graph may spend most of its time outside the accelerator."

.. END:table:0:8:2

Record the test evidence
------------------------

Save the BSP release, model checksum, input image, delegate path, thread count, first and average timings, prediction comparison and profile log. No target measurements are included in this guide.

References:
-----------

`PHYTEC Pollux AI Kit <https://www.phytec.in/en/produkte/development-kits/phyboard-pollux-ki-kit/>`_

`NXP i.MX Machine Learning User’s Guide <https://www.nxp.com/docs/en/user-guide/UG10166.pdf>`_

`TensorFlow Lite benchmark tool <https://github.com/tensorflow/tensorflow/tree/master/tensorflow/lite/tools/benchmark>`_

`Post-training quantization <https://ai.google.dev/edge/litert/models/post_training_quantization>`_
