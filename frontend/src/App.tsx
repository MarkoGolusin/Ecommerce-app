import { useState } from 'react';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';

import type { Product } from './types/product';

function App() {
  const [cart, setCart] = useState<Product[]>([]);

  const handleAddToCart = (product: Product) => {
    setCart((currentCart) => [...currentCart, product]);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar cartCount={cart.length} />

      <HomePage onAddToCart={handleAddToCart} />

      <Footer />
    </div>
  );
}

export default App;