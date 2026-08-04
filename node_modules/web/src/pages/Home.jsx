import React, { useState, useEffect } from 'react';
import { ShoppingCart, Clock } from 'lucide-react';
import { getActiveProduct, buyProduct } from '../services/api';

export default function Home() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [cartCount, setCartCount] = useState(0);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    getActiveProduct()
      .then((data) => {
        if (data.success) {
          setProduct(data);
          
          let totalSeconds = data.timeRemainingInSeconds;
          const hours = Math.floor(totalSeconds / 3600);
          totalSeconds %= 3600;
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;

          setTimeLeft({ hours, minutes, seconds });
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (loading || !product) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        
        getActiveProduct().then((data) => {
          if (data.success) setProduct(data);
        });

        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, product]);

  const handleBuy = async () => {
    if (!product || product.stock <= 0 || buying) return;

    setBuying(true);
    try {
      const res = await buyProduct(product.id);
      if (res.success) {
        setProduct((prev) => ({ ...prev, stock: res.newStock }));
        setCartCount((prev) => prev + 1);
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
      alert("Falha na comunicação com o servidor.");
    } finally {
      setBuying(false);
    }
  };

  const formatTwoDigits = (num) => String(num).padStart(2, '0');

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-zinc-800 flex items-center justify-center font-sans">
        <p className="text-amber-600 animate-pulse font-semibold">A carregar a montra rotativa...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white text-zinc-800 flex items-center justify-center font-sans">
        <p className="text-zinc-500 font-medium">Nenhum produto ativo na montra neste momento.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col justify-between selection:bg-amber-600 selection:text-white">
      {/* Top Banner */}


      {/* Header com Padding Original */}
      <header className="bg-white/95 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between text-sm">
          <nav className="flex items-center space-x-6 text-zinc-700 font-semibold uppercase tracking-wider text-[11px]">
              PRÓXIMO PRODUTO EM {formatTwoDigits(timeLeft.hours)}H {formatTwoDigits(timeLeft.minutes)}M
           
          </nav>

          {/* Logo */}
          <div className="flex items-center space-x-2 font-black text-xl tracking-tight text-zinc-950 uppercase">
            <img src="/assets/logo.png" alt="M Mobiolo Logo" className="w-8 h-8 object-contain"/>
            <div className="flex flex-col leading-tight">
              <span className="text-xl">MÔBIOLO</span>
              <span className="text-amber-900 text-[10px] font-bold tracking-widest -mt-1">ROTATIVA</span>
            </div>
          </div>

          <nav className="flex items-center space-x-6 text-zinc-700 font-semibold uppercase tracking-wider text-[11px]">
            <a href="#support" className="hover:text-zinc-950 transition">SUPORTE</a>
            <button className="flex items-center gap-2 hover:text-amber-800 transition border border-zinc-300 rounded-full px-4 py-1.5 bg-white text-zinc-900 font-bold group shadow-sm">
              <ShoppingCart size={16} className="text-zinc-600 group-hover:text-amber-800"/>
              <span>CARRINHO ({cartCount})</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Showcase com Limites de Dimensoes Originais */}
      <main className="relative flex-1 flex flex-col justify-center items-center py-8 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('/assets/showcase_bg.jpg')" }}>
        
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] pointer-events-none" />

        <div className="max-w-7xl w-full px-4 sm:px-6 lg:px-8 z-10 flex flex-col items-center">
          
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-center text-zinc-950 mb-8 uppercase leading-tight">
            <span className="text-zinc-900">{product.title}</span>
          </h1>

          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Cronômetro */}
            <div className="lg:col-span-3 flex flex-col items-center lg:items-start space-y-3">
              <span className="text-[11px] font-bold tracking-[0.2em] text-zinc-600 uppercase flex items-center gap-2">
                <Clock size={15} className="text-amber-800" /> OFERTA TERMINA EM:
              </span>
              <div className="flex gap-2">
                {[
                  { label: 'Hours', val: formatTwoDigits(timeLeft.hours) },
                  { label: 'Minutes', val: formatTwoDigits(timeLeft.minutes) },
                  { label: 'Seconds', val: formatTwoDigits(timeLeft.seconds) },
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="bg-[#f0f0f3] border-2 border-amber-900/10 shadow-md rounded-xl w-20 h-24 flex items-center justify-center">
                      <span className="font-mono text-4xl font-extrabold text-amber-900 tracking-wider">
                        {item.val}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 uppercase font-bold mt-1.5 tracking-wider">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Imagem + Pedestal */}
            <div className="lg:col-span-6 flex flex-col items-center relative group my-4 lg:my-0">
              <img 
                src={product.imageUrl} 
                alt={product.title} 
                className="w-[340px] h-[340px] object-contain transform transition duration-500 group-hover:scale-105 z-20"
              />
              <img 
                src="/assets/pedestal.png" 
                alt="Pedestal Base" 
                className="absolute bottom-[-10px] w-[380px] h-[180px] object-contain opacity-80 z-10 pointer-events-none group-hover:opacity-100 transition"
            />
            </div>

            <div className="hidden lg:block lg:col-span-3" />
          </div>

          {/* Rodapé da Montra */}
          <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_260px] gap-6 items-end mt-10 border-t border-zinc-200/80 pt-6">
            <div className="text-xs text-zinc-600 space-y-1 leading-relaxed">
              <p className="font-extrabold text-amber-900 uppercase tracking-wider text-[10px]">EDIÇÃO LIMITADA:</p>
              <p className="text-zinc-700">{product.description} Design Sofisticado para o Dia a Dia.</p>
            </div>

            <div className="text-right flex flex-col">
              <span className="block text-[10px] font-extrabold text-zinc-600 uppercase tracking-wider">PREÇO ESPECIAL:</span>
              <span className="text-4xl md:text-5xl font-extrabold text-zinc-950 tracking-tighter">
                AO {Number(product.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex flex-col space-y-2">
              <div className="flex justify-between items-center text-xs text-zinc-600">
                <span className="font-bold text-amber-900 tracking-wider text-[11px]">ESTOQUE ATUAL:</span>
                <span className="font-extrabold text-zinc-950 tracking-wider text-[11px]">{product.stock} UNIDADES</span>
              </div>
              <button 
                onClick={handleBuy}
                disabled={product.stock <= 0 || buying}
                className="w-full bg-gradient-to-r from-amber-800 to-amber-950 hover:from-amber-700 hover:to-amber-900 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold py-3 px-5 rounded-xl shadow-lg transform active:scale-[0.98] transition uppercase tracking-wider text-xs border border-amber-900/30"
              >
                {buying ? 'A PROCESSAR...' : product.stock > 0 ? 'COMPRAR AGORA' : 'ESGOTADO'}
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-transparent border-t border-zinc-200 text-zinc-500 text-center text-xs py-4">
        © 2026 D´DEUSDEV. Todos os direitos reservados.
      </footer>
    </div>
  );
}