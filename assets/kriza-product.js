class KrizaProductExtras extends HTMLElement {
  connectedCallback() {
    this.initSizeGuide();
    this.initPincodeChecker();
    this.initStickyAtc();
    this.initWishlistHook();
  }

  initSizeGuide() {
    const trigger = this.querySelector('[data-size-guide-open]');
    const modal = this.querySelector('[data-size-guide-modal]');
    if (!trigger || !modal) return;

    const close = () => modal.classList.remove('is-open');
    trigger.addEventListener('click', () => modal.classList.add('is-open'));
    modal.querySelector('[data-size-guide-close]')?.addEventListener('click', close);
    modal.querySelector('.kriza-modal__backdrop')?.addEventListener('click', close);
  }

  initPincodeChecker() {
    const form = this.querySelector('[data-pincode-form]');
    const result = this.querySelector('[data-pincode-result]');
    if (!form || !result) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[name="pincode"]');
      const pincode = input?.value?.trim();
      if (!pincode || pincode.length < 6) {
        result.textContent = 'Please enter a valid 6-digit pincode.';
        return;
      }
      const message = form.dataset.deliveryMessage || 'Delivery in 3–7 business days.';
      result.textContent = `${message} (Pincode: ${pincode})`;
    });
  }

  initStickyAtc() {
    const sticky = document.querySelector('[data-sticky-atc]');
    const mainBtn = document.querySelector('[id^="ProductSubmitButton-"]');
    const stickyBtn = sticky?.querySelector('[data-sticky-atc-btn]');
    if (!sticky || !mainBtn || !stickyBtn) return;

    stickyBtn.addEventListener('click', () => mainBtn.click());

    const observer = new IntersectionObserver(
      ([entry]) => {
        sticky.hidden = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(mainBtn);
  }

  initWishlistHook() {
    this.querySelectorAll('[data-wishlist-hook]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.dispatchEvent(
          new CustomEvent('kriza:wishlist-click', {
            bubbles: true,
            detail: {
              productId: btn.dataset.productId,
              variantId: btn.dataset.variantId,
            },
          })
        );
      });
    });
  }
}

customElements.define('kriza-product-extras', KrizaProductExtras);
