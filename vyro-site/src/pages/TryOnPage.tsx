import { useState } from 'react';
import { BookDemoButton, RequestPricingButton } from '../components/site/SiteCta';
import { getInitialTryOnProduct, TryOnViewer } from '../demo/TryOnViewer';
import type { Product } from '../demo/types';

export function TryOnPage() {
  const [activeProduct, setActiveProduct] = useState<Product>(getInitialTryOnProduct);

  return (
    <div className="tryon-page">
      <div className="tryon-page__bar">
        <a href="/" className="tryon-page__back">
          ← Back to site
        </a>
        <span className="tryon-page__title">Live try-on</span>
        <div className="tryon-page__actions">
          <RequestPricingButton className="tryon-page__link" />
          <BookDemoButton className="tryon-page__link tryon-page__link--solid">
            <span>Book a Demo</span>
          </BookDemoButton>
        </div>
      </div>
      <TryOnViewer activeProduct={activeProduct} onProductChange={setActiveProduct} />
    </div>
  );
}
