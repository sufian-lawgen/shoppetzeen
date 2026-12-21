if (!customElements.get('pz-mobile-cart')) {
  customElements.define('pz-mobile-cart', class extends HTMLElement {
    connectedCallback() {
      const source = document.getElementById(this.dataset.source);
      if (!source || !source.form || !('IntersectionObserver' in window)) return;
      const button = this.querySelector('button');
      const quantity = source.form.elements.namedItem('quantity');
      const footer = document.querySelector('footer.footer');
      this.events = new AbortController();
      const options = { signal: this.events.signal };
      let pastButton = false;
      let atFooter = false;
      const sync = () => {
        this.hidden = !pastButton || atFooter || source.disabled;
        button.disabled = source.getAttribute('aria-disabled') === 'true';
        const count = quantity?.valueAsNumber || 1;
        button.querySelector('span').textContent = count > 1 ? ' × ' + count : '';
      };
      this.observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === source) pastButton = entry.boundingClientRect.bottom <= 0;
          if (entry.target === footer) atFooter = entry.isIntersecting;
        }
        sync();
      });
      this.observer.observe(source);
      if (footer) this.observer.observe(footer);
      this.changes = new MutationObserver(sync);
      this.changes.observe(source, { attributes: true, attributeFilter: ['disabled', 'aria-disabled'] });
      quantity?.addEventListener('change', sync, options);
      button.addEventListener('click', () => {
        if (source.disabled || source.getAttribute('aria-disabled') === 'true') return;
        if (quantity && !quantity.checkValidity()) {
          quantity.focus();
          quantity.reportValidity();
          return;
        }
        source.click();
      }, options);
      const error = source.closest('product-form')?.querySelector('[role="alert"]');
      if (error) {
        this.errors = new MutationObserver(() => {
          if (!error.hidden && !this.hidden) error.scrollIntoView({ block: 'center' });
        });
        this.errors.observe(error, { attributes:true, attributeFilter:['hidden'] });
      }
      sync();
    }
    disconnectedCallback() {
      this.events?.abort();
      this.observer?.disconnect();
      this.changes?.disconnect();
      this.errors?.disconnect();
    }
  });
}
