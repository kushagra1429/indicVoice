
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];

    if (input && input.length > 0) {
      const channels = input.length;
      const frames = input[0].length;
      const mono = new Float32Array(frames);

      for (let channel = 0; channel < channels; channel++) {
        for (let i = 0; i < frames; i++) {
          mono[i] += input[channel][i] / channels;
        }
      }

      this.port.postMessage(mono, [mono.buffer]);
    }

    return true;
  }
}

registerProcessor("audio-processor", AudioProcessor);
