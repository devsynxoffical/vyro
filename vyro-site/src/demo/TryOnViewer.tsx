import { useCallback, useEffect, useRef, useState } from 'react';
import {
  TryOnEngine,
  type CameraFacing,
  type EngineStatus,
} from './engine/TryOnEngine';
import {
  GLASSES_VARIANTS,
  PRODUCTS,
  NECKLACE_VARIANTS,
  RING_VARIANTS,
  WATCH_VARIANTS,
  getDefaultProduct,
  type Product,
  type ProductType,
} from './types';
import './TryOnViewer.css';

interface TryOnViewerProps {
  activeProduct: Product;
  onProductChange: (product: Product) => void;
  /** Products to offer; defaults to the demo catalogue */
  products?: Product[];
}

function hintFor(type: ProductType, facing: CameraFacing): string {
  const back = facing === 'environment';
  switch (type) {
    case 'glasses':
      return back ? 'Point the camera at your face' : 'Look at the camera';
    case 'necklace':
      return back ? 'Point the camera at your face and shoulders' : 'Face the camera, shoulders in view';
    case 'watch':
      return back ? 'Point the back camera at your wrist' : 'Show your wrist to the camera (or switch to Back camera)';
    case 'ring':
      return back ? 'Point the back camera at your ring finger' : 'Show your ring finger (or switch to Back camera)';
  }
}

export function TryOnViewer({ activeProduct, onProductChange, products }: TryOnViewerProps) {
  const catalog = products ?? PRODUCTS;
  const catalogRef = useRef(catalog);
  catalogRef.current = catalog;
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TryOnEngine | null>(null);
  const productRef = useRef(activeProduct);
  const cameraFacingRef = useRef<CameraFacing>('user');

  const [status, setStatus] = useState<EngineStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [tracking, setTracking] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user');
  const [switchingCamera, setSwitchingCamera] = useState(false);

  productRef.current = activeProduct;
  cameraFacingRef.current = cameraFacing;

  // Bumped on every (re)start and on unmount so late async results from a
  // superseded engine are ignored instead of clobbering the live one.
  const generationRef = useRef(0);

  const initEngine = useCallback(async () => {
    const videoElement = videoRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!videoElement || !overlayCanvas) return;

    const generation = ++generationRef.current;
    const isCurrent = () => generation === generationRef.current;

    engineRef.current?.destroy();
    setTracking(false);

    const engine = new TryOnEngine({
      onStatus: (s, msg) => {
        if (!isCurrent()) return;
        setStatus(s);
        setStatusMessage(msg ?? '');
      },
      onFps: () => {},
      onTracking: (value) => {
        if (isCurrent()) setTracking(value);
      },
      onModelLoading: (value) => {
        if (isCurrent()) setModelLoading(value);
      },
    });
    engineRef.current = engine;
    engine.setCatalog(catalogRef.current);

    try {
      await engine.init(
        { videoElement, overlayCanvas },
        { facingMode: cameraFacingRef.current, initialProductType: productRef.current.type },
      );
      if (!isCurrent()) return;
      engine.start();
      setCameraFacing(engine.getCameraFacing());
      await engine.setProduct(productRef.current);
    } catch (err) {
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
      if (isCurrent()) {
        setStatus('error');
        setStatusMessage(err instanceof Error ? err.message : 'Failed to start camera');
      }
    }
  }, []);

  useEffect(() => {
    void initEngine();
    return () => {
      generationRef.current++;
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [initEngine]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setTracking(false);
    void engine.setProduct(activeProduct);
  }, [activeProduct]);

  const selectCamera = async (targetFacing: CameraFacing) => {
    if (switchingCamera) return;
    if (cameraFacing === targetFacing && status === 'ready') return;
    setSwitchingCamera(true);
    const previous = cameraFacing;
    setCameraFacing(targetFacing);
    cameraFacingRef.current = targetFacing;
    try {
      if (!engineRef.current || status !== 'ready') {
        await initEngine();
      } else {
        const actual = await engineRef.current.switchCamera(targetFacing);
        setCameraFacing(actual);
        if (actual !== targetFacing && targetFacing === 'environment') {
          setStatusMessage('Back camera not available on this device');
        }
      }
    } catch (err) {
      setCameraFacing(engineRef.current?.getCameraFacing() ?? previous);
      setStatus('error');
      setStatusMessage(err instanceof Error ? err.message : 'Failed to switch camera');
    } finally {
      setSwitchingCamera(false);
    }
  };

  const flipCamera = async () => {
    const next: CameraFacing = cameraFacing === 'user' ? 'environment' : 'user';
    await selectCamera(next);
  };

  const takeScreenshot = () => {
    const video = videoRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!video || !overlayCanvas || !video.videoWidth) return;

    const out = document.createElement('canvas');
    out.width = video.videoWidth;
    out.height = video.videoHeight;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    if (cameraFacing === 'user') {
      ctx.save();
      ctx.translate(out.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(video, 0, 0);
    }
    ctx.drawImage(overlayCanvas, 0, 0);

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vyro-${activeProduct.id}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const hint = hintFor(activeProduct.type, cameraFacing);
  const ready = status === 'ready';

  return (
    <div className="tryon-app">
      <div className="tryon-stage">
        <video
          ref={videoRef}
          className={`tryon-stage__video ${cameraFacing === 'user' ? 'is-mirrored' : ''}`}
          playsInline
          autoPlay
          muted
        />
        <canvas ref={overlayCanvasRef} className="tryon-stage__overlay" />

        {status !== 'ready' && (
          <div className="tryon-stage__loader">
            {status === 'error' ? (
              <>
                <p>{statusMessage || 'Camera access required'}</p>
                <button type="button" className="tryon-btn tryon-btn--primary" onClick={() => void initEngine()}>
                  Allow camera & retry
                </button>
              </>
            ) : (
              <>
                <div className="tryon-spinner" />
                <p>{statusMessage || 'Starting virtual try-on…'}</p>
              </>
            )}
          </div>
        )}

        <div className="tryon-stage__top-bar">
          <div className="tryon-stage__status" aria-live="polite">
            {ready && (
              <span className={tracking ? 'is-on' : ''}>
                {tracking ? 'Tracking active' : modelLoading ? 'Loading tracker…' : 'Finding target…'}
              </span>
            )}
          </div>

          <div className="tryon-camera-toggle" role="group" aria-label="Camera selection">
            <button
              type="button"
              className={`tryon-camera-toggle__btn ${cameraFacing === 'user' ? 'is-active' : ''}`}
              onClick={() => void selectCamera('user')}
              disabled={switchingCamera}
              title="Use front-facing camera"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="tryon-camera-toggle__icon" aria-hidden>
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
              <span>Front</span>
            </button>
            <button
              type="button"
              className={`tryon-camera-toggle__btn ${cameraFacing === 'environment' ? 'is-active' : ''}`}
              onClick={() => void selectCamera('environment')}
              disabled={switchingCamera}
              title="Use back-facing camera"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="tryon-camera-toggle__icon" aria-hidden>
                <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.12-1.12A1 1 0 009.878 3H6.122a1 1 0 00-.707.293l-1.12 1.12A1 1 0 013.586 5H4zm6 9a4 4 0 100-8 4 4 0 000 8z" clipRule="evenodd" />
              </svg>
              <span>Back</span>
            </button>
          </div>
        </div>

        {ready && <p className="tryon-stage__hint">{hint}</p>}

        <div className="tryon-stage__actions">
          <button
            type="button"
            className="tryon-icon-btn"
            aria-label="Restart camera"
            disabled={!ready || switchingCamera}
            onClick={() => void initEngine()}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M4 12a8 8 0 0113.7-5.7M20 12a8 8 0 01-13.7 5.7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M16 4h4v4M8 20H4v-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="tryon-btn tryon-btn--capture"
            disabled={!ready}
            onClick={takeScreenshot}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 5v10M8 11l4 4 4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Take Screenshot
          </button>
          <button
            type="button"
            className={`tryon-icon-btn ${switchingCamera ? 'is-switching' : ''}`}
            aria-label={cameraFacing === 'user' ? 'Switch to back camera' : 'Switch to front camera'}
            disabled={!ready || switchingCamera}
            title={cameraFacing === 'user' ? 'Switch to back camera' : 'Switch to front camera'}
            onClick={() => void flipCamera()}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 10c0-4.418-3.582-8-8-8s-8 3.582-8 8c0 2.21.896 4.21 2.343 5.657" />
              <path d="M4 14c0 4.418 3.582 8 8 8s8-3.582 8-8c0-2.21-.896-4.21-2.343-5.657" />
              <polyline points="2 6 4 10 8 10" />
              <polyline points="22 18 20 14 16 14" />
            </svg>
          </button>
        </div>
      </div>

      <div className="tryon-picker">
        <p className="tryon-picker__label">Select an accessory</p>
        <div className="tryon-rail" role="listbox" aria-label="Accessories">
          {catalog.map((product) => {
            const selected = activeProduct.id === product.id;
            return (
              <button
                key={product.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`tryon-tile ${selected ? 'is-selected' : ''}`}
                onClick={() => onProductChange(product)}
              >
                <img src={product.image} alt="" />
              </button>
            );
          })}
        </div>
        {products ? (
          <p className="tryon-picker__meta">
            {activeProduct.name}
            {activeProduct.price ? ` · ${activeProduct.price}` : ''}
          </p>
        ) : (activeProduct.type === 'ring' && RING_VARIANTS.length > 1) ||
          (activeProduct.type === 'glasses' && GLASSES_VARIANTS.length > 1) ||
          (activeProduct.type === 'watch' && WATCH_VARIANTS.length > 1) ||
          (activeProduct.type === 'necklace' && NECKLACE_VARIANTS.length > 1) ? (
          <p className="tryon-picker__meta">{activeProduct.name}</p>
        ) : null}
      </div>
    </div>
  );
}

export function getInitialTryOnProduct(): Product {
  return getDefaultProduct('watch');
}
