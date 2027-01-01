(() => {
  const KEY = 'everform-cart';
  const readCart = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      return Object.fromEntries(Object.entries(raw)
        .filter(([name, qty]) => typeof name === 'string' && name.trim() && Number.isInteger(Number(qty)) && Number(qty) > 0)
        .map(([name, qty]) => [name, Math.min(99, Number(qty))]));
    } catch { return {}; }
  };
  let cart = readCart();
  const count = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* Cart remains usable for this page view. */ }
    render();
  };
  const render = () => {
    const countNode = document.getElementById('count');
    if (countNode) countNode.textContent = String(count());
    const root = document.getElementById('cart');
    if (!root) return;
    root.replaceChildren();
    const names = Object.keys(cart);
    if (!names.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Your cart is empty.';
      root.append(empty);
      return;
    }
    for (const name of names) {
      const line = document.createElement('div');
      line.className = 'row cart-line';
      const label = document.createElement('span');
      label.textContent = `${name} × ${cart[name]}`;
      const controls = document.createElement('div');
      controls.className = 'cart-controls';
      const removeOne = document.createElement('button');
      removeOne.type = 'button';
      removeOne.textContent = '−';
      removeOne.setAttribute('aria-label', `Remove one ${name}`);
      removeOne.onclick = () => { cart[name] -= 1; if (cart[name] <= 0) delete cart[name]; persist(); };
      const addOne = document.createElement('button');
      addOne.type = 'button';
      addOne.textContent = '+';
      addOne.setAttribute('aria-label', `Add one ${name}`);
      addOne.disabled = cart[name] >= 99;
      addOne.onclick = () => { cart[name] = Math.min(99, cart[name] + 1); persist(); };
      const removeAll = document.createElement('button');
      removeAll.type = 'button';
      removeAll.textContent = 'Remove';
      removeAll.onclick = () => { delete cart[name]; persist(); };
      controls.append(removeOne, addOne, removeAll);
      line.append(label, controls);
      root.append(line);
    }
  };
  document.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', () => {
      const name = button.dataset.add;
      if (!name) return;
      cart[name] = Math.min(99, (cart[name] || 0) + 1);
      persist();
      const message = document.getElementById('msg');
      if (message) message.textContent = 'Saved to your cart.';
    });
  });
  render();
})();
