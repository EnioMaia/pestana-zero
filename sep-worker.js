/* Palco Cifras — separador de faixas (roda em segundo plano)
   IA: HTDemucs (Meta, MIT) exportado para ONNX; funções de STFT/máscara adaptadas de demucs-web (timcsy, MIT).
   Recebe áudio estéreo 44,1 kHz e devolve, em pedaços, as faixas: bateria, baixo, outros e voz. */
'use strict';
const CONSTANTS = { SAMPLE_RATE: 44100, FFT_SIZE: 4096, HOP_SIZE: 1024, TRAINING_SAMPLES: 343980, MODEL_SPEC_BINS: 2048, MODEL_SPEC_FRAMES: 336, SEGMENT_OVERLAP: 0.25, TRACKS: ['drums', 'bass', 'other', 'vocals'] };
/**
 * Fast FFT/iFFT implementation using Cooley-Tukey radix-2 algorithm
 */

const fftTwiddles = new Map();
const ifftTwiddles = new Map();
const hannWindows = new Map();

function getFFTTwiddles(n) {
  if (fftTwiddles.has(n)) return fftTwiddles.get(n);
  const real = new Float32Array(n / 2);
  const imag = new Float32Array(n / 2);
  for (let k = 0; k < n / 2; k++) {
    const angle = -2 * Math.PI * k / n;
    real[k] = Math.cos(angle);
    imag[k] = Math.sin(angle);
  }
  const twiddles = { real, imag };
  fftTwiddles.set(n, twiddles);
  return twiddles;
}

function getIFFTTwiddles(n) {
  if (ifftTwiddles.has(n)) return ifftTwiddles.get(n);
  const real = new Float32Array(n / 2);
  const imag = new Float32Array(n / 2);
  for (let k = 0; k < n / 2; k++) {
    const angle = 2 * Math.PI * k / n;
    real[k] = Math.cos(angle);
    imag[k] = Math.sin(angle);
  }
  const twiddles = { real, imag };
  ifftTwiddles.set(n, twiddles);
  return twiddles;
}

function getHannWindow(size) {
  if (hannWindows.has(size)) return hannWindows.get(size);
  const window = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    window[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / size));
  }
  hannWindows.set(size, window);
  return window;
}

function bitReverse(n, bits) {
  let result = 0;
  for (let i = 0; i < bits; i++) {
    result = (result << 1) | (n & 1);
    n >>= 1;
  }
  return result;
}

function fft(realOut, imagOut, realIn, n) {
  const bits = Math.log2(n) | 0;
  const twiddles = getFFTTwiddles(n);

  for (let i = 0; i < n; i++) {
    const j = bitReverse(i, bits);
    realOut[i] = realIn[j];
    imagOut[i] = 0;
  }

  for (let size = 2; size <= n; size *= 2) {
    const halfSize = size / 2;
    const step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0; j < halfSize; j++) {
        const k = j * step;
        const tReal = twiddles.real[k];
        const tImag = twiddles.imag[k];
        const idx1 = i + j;
        const idx2 = i + j + halfSize;
        const eReal = realOut[idx1];
        const eImag = imagOut[idx1];
        const oReal = realOut[idx2] * tReal - imagOut[idx2] * tImag;
        const oImag = realOut[idx2] * tImag + imagOut[idx2] * tReal;
        realOut[idx1] = eReal + oReal;
        imagOut[idx1] = eImag + oImag;
        realOut[idx2] = eReal - oReal;
        imagOut[idx2] = eImag - oImag;
      }
    }
  }
}

function ifft(realOut, imagOut, realIn, imagIn, n) {
  const bits = Math.log2(n) | 0;
  const twiddles = getIFFTTwiddles(n);

  for (let i = 0; i < n; i++) {
    const j = bitReverse(i, bits);
    realOut[i] = realIn[j];
    imagOut[i] = imagIn[j];
  }

  for (let size = 2; size <= n; size *= 2) {
    const halfSize = size / 2;
    const step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0; j < halfSize; j++) {
        const k = j * step;
        const tReal = twiddles.real[k];
        const tImag = twiddles.imag[k];
        const idx1 = i + j;
        const idx2 = i + j + halfSize;
        const eReal = realOut[idx1];
        const eImag = imagOut[idx1];
        const oReal = realOut[idx2] * tReal - imagOut[idx2] * tImag;
        const oImag = realOut[idx2] * tImag + imagOut[idx2] * tReal;
        realOut[idx1] = eReal + oReal;
        imagOut[idx1] = eImag + oImag;
        realOut[idx2] = eReal - oReal;
        imagOut[idx2] = eImag - oImag;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    realOut[i] /= n;
    imagOut[i] /= n;
  }
}

function stft(signal, fftSize, hopSize) {
  const numFrames = Math.floor((signal.length - fftSize) / hopSize) + 1;
  const numBins = fftSize / 2 + 1;
  const window = getHannWindow(fftSize);
  const scale = 1.0 / Math.sqrt(fftSize);

  const specReal = new Float32Array(numFrames * numBins);
  const specImag = new Float32Array(numFrames * numBins);
  const frameReal = new Float32Array(fftSize);
  const frameImag = new Float32Array(fftSize);
  const windowedFrame = new Float32Array(fftSize);

  for (let frame = 0; frame < numFrames; frame++) {
    const start = frame * hopSize;
    for (let i = 0; i < fftSize; i++) {
      windowedFrame[i] = signal[start + i] * window[i];
    }
    fft(frameReal, frameImag, windowedFrame, fftSize);
    const outOffset = frame * numBins;
    for (let k = 0; k < numBins; k++) {
      specReal[outOffset + k] = frameReal[k] * scale;
      specImag[outOffset + k] = frameImag[k] * scale;
    }
  }

  return { real: specReal, imag: specImag, numFrames, numBins };
}

function istft(specReal, specImag, numFrames, numBins, fftSize, hopSize, length) {
  const outputLength = length || (numFrames - 1) * hopSize + fftSize;
  const output = new Float32Array(outputLength);
  const windowSum = new Float32Array(outputLength);
  const window = getHannWindow(fftSize);
  const scale = Math.sqrt(fftSize);

  const fullReal = new Float32Array(fftSize);
  const fullImag = new Float32Array(fftSize);
  const outReal = new Float32Array(fftSize);
  const outImag = new Float32Array(fftSize);

  for (let frame = 0; frame < numFrames; frame++) {
    fullReal.fill(0);
    fullImag.fill(0);

    for (let k = 0; k < numBins; k++) {
      fullReal[k] = specReal[frame * numBins + k];
      fullImag[k] = specImag[frame * numBins + k];
    }

    for (let k = 1; k < numBins - 1; k++) {
      fullReal[fftSize - k] = fullReal[k];
      fullImag[fftSize - k] = -fullImag[k];
    }

    ifft(outReal, outImag, fullReal, fullImag, fftSize);

    const start = frame * hopSize;
    for (let i = 0; i < fftSize && start + i < outputLength; i++) {
      output[start + i] += outReal[i] * window[i] * scale;
      windowSum[start + i] += window[i] * window[i];
    }
  }

  for (let i = 0; i < outputLength; i++) {
    if (windowSum[i] > 1e-8) {
      output[i] /= windowSum[i];
    }
  }

  return output;
}

function reflectPad(signal, padLeft, padRight) {
  const length = signal.length;
  const output = new Float32Array(padLeft + length + padRight);

  for (let i = 0; i < padLeft; i++) {
    const srcIdx = Math.min(padLeft - i, length - 1);
    output[i] = signal[srcIdx];
  }

  output.set(signal, padLeft);

  for (let i = 0; i < padRight; i++) {
    const srcIdx = Math.max(0, length - 2 - i);
    output[padLeft + length + i] = signal[srcIdx];
  }

  return output;
}

/**
 * Demucs audio processor - Core separation logic
 */




const { SAMPLE_RATE, FFT_SIZE, HOP_SIZE, TRAINING_SAMPLES, MODEL_SPEC_BINS, MODEL_SPEC_FRAMES, SEGMENT_OVERLAP, TRACKS } = CONSTANTS;

/**
 * Convert model frequency output to complex spectrogram per track
 */
function standaloneMask(freqOutput) {
  const numTracks = 4;
  const numChannels = 4;
  const numBins = MODEL_SPEC_BINS;
  const numFrames = MODEL_SPEC_FRAMES;
  const result = [];

  for (let t = 0; t < numTracks; t++) {
    const trackSpec = {
      leftReal: new Float32Array(numBins * numFrames),
      leftImag: new Float32Array(numBins * numFrames),
      rightReal: new Float32Array(numBins * numFrames),
      rightImag: new Float32Array(numBins * numFrames)
    };

    for (let f = 0; f < numFrames; f++) {
      for (let b = 0; b < numBins; b++) {
        const baseIdx = t * numChannels * numBins * numFrames;
        const outIdx = b * numFrames + f;
        trackSpec.leftReal[outIdx] = freqOutput[baseIdx + 0 * numBins * numFrames + b * numFrames + f];
        trackSpec.leftImag[outIdx] = freqOutput[baseIdx + 1 * numBins * numFrames + b * numFrames + f];
        trackSpec.rightReal[outIdx] = freqOutput[baseIdx + 2 * numBins * numFrames + b * numFrames + f];
        trackSpec.rightImag[outIdx] = freqOutput[baseIdx + 3 * numBins * numFrames + b * numFrames + f];
      }
    }
    result.push(trackSpec);
  }

  return result;
}

/**
 * Convert complex spectrogram back to time domain (iSTFT with proper offsets)
 */
function standaloneIspec(trackSpec, targetLength) {
  const numBins = MODEL_SPEC_BINS;
  const numFrames = MODEL_SPEC_FRAMES;
  const hopLength = HOP_SIZE;
  const paddedBins = numBins + 1;
  const paddedFrames = numFrames + 4;

  const padChannel = (real, imag) => {
    const paddedReal = new Float32Array(paddedFrames * paddedBins);
    const paddedImag = new Float32Array(paddedFrames * paddedBins);

    for (let f = 0; f < numFrames; f++) {
      for (let b = 0; b < numBins; b++) {
        const srcIdx = b * numFrames + f;
        const dstFrame = f + 2;
        const dstIdx = dstFrame * paddedBins + b;
        paddedReal[dstIdx] = real[srcIdx];
        paddedImag[dstIdx] = imag[srcIdx];
      }
    }
    return { real: paddedReal, imag: paddedImag };
  };

  const leftPadded = padChannel(trackSpec.leftReal, trackSpec.leftImag);
  const rightPadded = padChannel(trackSpec.rightReal, trackSpec.rightImag);

  const centerPad = FFT_SIZE / 2;
  const pad = Math.floor(hopLength / 2) * 3;
  const istftLength = (paddedFrames - 1) * hopLength + FFT_SIZE;

  const leftOut = istft(leftPadded.real, leftPadded.imag, paddedFrames, paddedBins, FFT_SIZE, hopLength, istftLength);
  const rightOut = istft(rightPadded.real, rightPadded.imag, paddedFrames, paddedBins, FFT_SIZE, hopLength, istftLength);

  const totalOffset = centerPad + pad;
  const left = leftOut.subarray(totalOffset, totalOffset + targetLength);
  const right = rightOut.subarray(totalOffset, totalOffset + targetLength);

  return { left: new Float32Array(left), right: new Float32Array(right) };
}

/**
 * Prepare model input from stereo audio
 */
function prepareModelInput(leftChannel, rightChannel) {
  const inputLength = TRAINING_SAMPLES;

  const paddedLeft = new Float32Array(inputLength);
  const paddedRight = new Float32Array(inputLength);
  const copyLen = Math.min(leftChannel.length, inputLength);
  paddedLeft.set(leftChannel.subarray(0, copyLen));
  paddedRight.set(rightChannel.subarray(0, copyLen));

  const le = Math.ceil(inputLength / HOP_SIZE);
  const pad = Math.floor(HOP_SIZE / 2) * 3;
  const padRight = pad + le * HOP_SIZE - inputLength;

  const stftInputLeft = reflectPad(paddedLeft, pad, padRight);
  const stftInputRight = reflectPad(paddedRight, pad, padRight);

  const centerPad = FFT_SIZE / 2;
  const centeredLeft = reflectPad(stftInputLeft, centerPad, centerPad);
  const centeredRight = reflectPad(stftInputRight, centerPad, centerPad);

  const stftLeft = stft(centeredLeft, FFT_SIZE, HOP_SIZE);
  const stftRight = stft(centeredRight, FFT_SIZE, HOP_SIZE);

  const numBins = MODEL_SPEC_BINS;
  const numFrames = MODEL_SPEC_FRAMES;
  const frameOffset = 2;

  const magSpec = new Float32Array(4 * numBins * numFrames);

  for (let f = 0; f < numFrames; f++) {
    const srcFrame = f + frameOffset;
    for (let b = 0; b < numBins; b++) {
      const srcIdx = srcFrame * stftLeft.numBins + b;
      magSpec[0 * numBins * numFrames + b * numFrames + f] = stftLeft.real[srcIdx];
      magSpec[1 * numBins * numFrames + b * numFrames + f] = stftLeft.imag[srcIdx];
      magSpec[2 * numBins * numFrames + b * numFrames + f] = stftRight.real[srcIdx];
      magSpec[3 * numBins * numFrames + b * numFrames + f] = stftRight.imag[srcIdx];
    }
  }

  const waveform = new Float32Array(2 * inputLength);
  waveform.set(paddedLeft, 0);
  waveform.set(paddedRight, inputLength);

  return { waveform, magSpec, numBins, numFrames, originalLength: leftChannel.length };
}


const MODEL_URL = 'https://huggingface.co/timcsy/demucs-web-onnx/resolve/main/htdemucs_embedded.onnx';
let session = null, ortReady = false, epUsed = '';
function post(type, d, tr) { self.postMessage(Object.assign({ type }, d || {}), tr || []); }
async function getModel(url) {
  let cache = null; try { cache = await caches.open('pz-models-v1'); } catch (e) {}
  if (cache) { const hit = await cache.match(url); if (hit) { post('log', { msg: 'Modelo já está no aparelho' }); return await hit.arrayBuffer(); } }
  const res = await fetch(url); if (!res.ok) throw new Error('Não consegui baixar o modelo (' + res.status + ')');
  const total = +res.headers.get('Content-Length') || 0; const rd = res.body.getReader(); const parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; post('download', { got, total }); }
  const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  if (cache) { try { await cache.put(url, new Response(buf.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) { post('log', { msg: 'Sem espaço para guardar o modelo; vai baixar de novo da próxima vez' }); } }
  return buf.buffer;
}
async function init(o) {
  if (!ortReady) { importScripts(o.ortBase + 'ort.webgpu.min.js'); ort.env.wasm.wasmPaths = o.ortBase; ortReady = true; }
  if (session) return;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
  const buf = await getModel(o.modelUrl || MODEL_URL);
  post('log', { msg: 'Preparando a IA…' });
  const eps = [];
  if (o.webgpu !== false && self.navigator && navigator.gpu) { try { const ad = await navigator.gpu.requestAdapter(); if (ad) eps.push('webgpu'); } catch (e) {} }
  eps.push('wasm');
  for (const ep of eps) {
    try { session = await ort.InferenceSession.create(buf, { executionProviders: [ep], graphOptimizationLevel: 'basic' }); epUsed = ep; break; }
    catch (e) { post('log', { msg: 'Não deu com ' + ep + ': ' + (e && e.message || e) }); }
  }
  if (!session) throw new Error('A IA não conseguiu iniciar neste aparelho');
  post('ready', { ep: epUsed, threads: ort.env.wasm.numThreads });
}
async function separate(L, R) {
  const { TRAINING_SAMPLES: T, MODEL_SPEC_BINS: NB, MODEL_SPEC_FRAMES: NF, SEGMENT_OVERLAP } = CONSTANTS;
  const N = L.length, stride = Math.floor(T * (1 - SEGMENT_OVERLAP));
  const nSeg = Math.max(1, Math.ceil(Math.max(0, N - T) / stride) + 1);
  // acumuladores do tamanho de um segmento: o que fica pronto é enviado e descartado (pouca memória)
  const acc = [0, 1, 2, 3].map(() => [new Float32Array(T + stride), new Float32Array(T + stride)]), w = new Float32Array(T + stride);
  let base = 0, seg = 0; const t0 = Date.now();
  for (let start = 0; start < N; start += stride) {
    const end = Math.min(start + T, N), len = end - start;
    const sl = new Float32Array(T), sr = new Float32Array(T); sl.set(L.subarray(start, end)); sr.set(R.subarray(start, end));
    const inp = prepareModelInput(sl, sr);
    const feeds = {}; feeds[session.inputNames[0]] = new ort.Tensor('float32', inp.waveform, [1, 2, T]);
    if (session.inputNames.length > 1) feeds[session.inputNames[1]] = new ort.Tensor('float32', inp.magSpec, [1, 4, NB, NF]);
    const out = await session.run(feeds);
    let td = null, ts = null, fd = null;
    for (const nm of session.outputNames) { const t = out[nm]; if (t.dims.length === 4 && t.dims[2] === 2) { td = t.data; ts = t.dims; } else if (t.dims.length === 5 && t.dims[2] === 4) fd = t.data; }
    if (!td) throw new Error('Saída da IA inesperada');
    const specs = fd ? standaloneMask(fd) : null, S = ts[3], C = ts[2];
    const win = new Float32Array(len); for (let i = 0; i < len; i++) win[i] = Math.min(Math.min(i / (stride * 0.5), 1), Math.min((len - i) / (stride * 0.5), 1));
    const off = start - base;
    for (let k = 0; k < 4; k++) {
      const fo = specs ? standaloneIspec(specs[k], T) : null;
      const al = acc[k][0], ar = acc[k][1];
      for (let i = 0; i < len; i++) {
        let l = td[k * C * S + i], r = td[k * C * S + S + i];
        if (fo) { l += fo.left[i] || 0; r += fo.right[i] || 0; }
        al[off + i] += l * win[i]; ar[off + i] += r * win[i];
      }
    }
    for (let i = 0; i < len; i++) w[off + i] += win[i];
    seg++;
    // parte pronta: tudo antes do início do próximo segmento
    const last = start + stride >= N, ready = last ? (end - base) : stride;
    const chunk = acc.map(([al, ar]) => { const l = new Float32Array(ready), r = new Float32Array(ready); for (let i = 0; i < ready; i++) { const ww = w[i] > 0 ? w[i] : 1; l[i] = al[i] / ww; r[i] = ar[i] / ww; } return [l, r]; });
    const tr = []; chunk.forEach(([l, r]) => tr.push(l.buffer, r.buffer));
    post('chunk', { stems: chunk, n: ready, at: base }, tr);
    // desliza a janela
    for (const [al, ar] of acc) { al.copyWithin(0, ready); ar.copyWithin(0, ready); al.fill(0, al.length - ready); ar.fill(0, ar.length - ready); }
    w.copyWithin(0, ready); w.fill(0, w.length - ready); base += ready;
    const el = (Date.now() - t0) / 1000; post('progress', { seg, nSeg, eta: Math.round(el / seg * (nSeg - seg)) });
    if (last) break;
  }
  post('done', { ep: epUsed });
}
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'init') { await init(m); }
    if (m.type === 'run') { await init(m); await separate(m.left, m.right); }
  } catch (err) { post('error', { msg: (err && err.message) || String(err) }); }
};
