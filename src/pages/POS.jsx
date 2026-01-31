import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "urunler"), (snapshot) => {
      const urunler = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      urunler.sort((a, b) => (a.category === 'Menü' ? -1 : 1));
      setProducts(urunler);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem.quantity > 1) {
      setCart(cart.map(item => item.id === productId ? { ...item, quantity: item.quantity - 1 } : item));
    } else {
      setCart(cart.filter(item => item.id !== productId));
    }
  };

  const totalAmount = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  // 🔥 FİŞ YAZDIRMA FONKSİYONU
  const fisYazdir = (paymentMethod) => {
    const printWindow = window.open('', '_blank', 'width=300,height=600');
    const tarih = new Date().toLocaleString('tr-TR');
    
    let urunlerHtml = '';
    cart.forEach(item => {
      urunlerHtml += `
        <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:5px;">
          <span>${item.quantity} x ${item.name}</span>
          <span>${(item.price * item.quantity)} TL</span>
        </div>`;
    });

    printWindow.document.write(`
      <html>
        <body style="font-family:monospace; width:80mm; padding:10px; margin:0;">
          <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:10px; margin-bottom:10px;">
            <h2 style="margin:0;">DAS ALMAN'S</h2>
            <div style="font-size:12px;">${tarih}</div>
            <div style="font-size:12px;">Ödeme: ${paymentMethod}</div>
          </div>
          ${urunlerHtml}
          <div style="border-top:1px dashed #000; margin-top:10px; padding-top:10px; font-weight:bold; font-size:18px; display:flex; justify-content:space-between;">
            <span>TOPLAM:</span>
            <span>${totalAmount} TL</span>
          </div>
          <div style="text-align:center; margin-top:20px; font-size:12px;">Afiyet Olsun!</div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCheckout = async (paymentMethod) => {
    if (cart.length === 0) return;
    try {
      await addDoc(collection(db, "siparisler"), {
        items: cart,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        createdAt: serverTimestamp()
      });
      
      // 🔥 Önce fişi yazdır, sonra sepeti boşalt
      fisYazdir(paymentMethod);
      setCart([]);
      
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '20px', height: '88vh' }}>
      {/* SOL: ÜRÜN BUTONLARI */}
      <div style={{ flex: 2.5, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', alignContent: 'start' }}>
        {products.map(product => (
          <div key={product.id} onClick={() => addToCart(product)} style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '15px', padding: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontWeight: 'bold', fontSize: '15px' }}>{product.name}</div>
            <div style={{ color: '#10b981', fontWeight: '900', fontSize: '18px', marginTop: '10px' }}>{product.price} ₺</div>
          </div>
        ))}
      </div>

      {/* SAĞ: SEPET */}
      <div style={{ flex: 1.2, backgroundColor: 'white', borderRadius: '20px', padding: '20px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        <h2 style={{ margin: '0 0 15px 0', fontSize: '20px' }}>Sipariş</h2>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {cart.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{item.name}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>{item.price} ₺</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => removeFromCart(item.id)} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #dc2626', color: '#dc2626', backgroundColor: 'white', fontWeight: 'bold', cursor: 'pointer' }}>-</button>
                <span style={{ fontWeight: 'bold' }}>{item.quantity}</span>
                <button onClick={() => addToCart(item)} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #10b981', color: '#10b981', backgroundColor: 'white', fontWeight: 'bold', cursor: 'pointer' }}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '20px', borderTop: '2px solid #f3f4f6', paddingTop: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: '900', marginBottom: '20px' }}>
            <span>TOPLAM:</span>
            <span>{totalAmount} ₺</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button onClick={() => handleCheckout('Nakit')} style={{ padding: '18px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>💵 NAKİT</button>
            <button onClick={() => handleCheckout('Kart')} style={{ padding: '18px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>💳 KART</button>
          </div>
        </div>
      </div>
    </div>
  );
}