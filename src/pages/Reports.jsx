import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { TEMA } from '../config';

export default function Reports() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ dailyRevenue: 0, totalOrders: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 CANLI BAĞLANTI (Realtime Listener)
    // Siparişler koleksiyonunu dinliyoruz. Veri tabanına yeni sipariş düştüğü an burası güncellenir.
    const q = query(
      collection(db, "siparisler"), 
      orderBy("createdAt", "desc"), // En yeniden eskiye
      limit(50) // Son 50 siparişi göster (Sistemi yormamak için)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const siparisListesi = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setOrders(siparisListesi);

      // --- BASİT HESAPLAMALAR ---
      // Gerçek hayatta bunu "Bugünün Tarihi"ne göre filtreleriz.
      // Şimdilik ekrandaki veriyi topluyoruz.
      const ciro = siparisListesi.reduce((total, order) => total + Number(order.totalAmount || 0), 0);
      
      setStats({
        dailyRevenue: ciro,
        totalOrders: siparisListesi.length
      });
      
      setLoading(false);
    });

    // Sayfadan çıkınca dinlemeyi durdur (Performans için)
    return () => unsubscribe();
  }, []);

  // Tarih Formatlayıcı (Örn: 14:30)
  const formatTime = (timestamp) => {
    if (!timestamp) return "-";
    const date = timestamp.toDate();
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      
      <h1 style={{ color: '#111827', fontSize: '28px', marginBottom: '30px' }}>📈 Finans & Canlı İzleme</h1>

      {/* --- KARTLAR (ÖZET BİLGİ) --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        {/* CİRO KARTI */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderLeft: '5px solid #10b981' }}>
          <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase' }}>TOPLAM CİRO</div>
          <div style={{ fontSize: '36px', fontWeight: '900', color: '#111827', marginTop: '10px' }}>
            {stats.dailyRevenue.toLocaleString('tr-TR')} ₺
          </div>
        </div>

        {/* SİPARİŞ SAYISI KARTI */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderLeft: '5px solid #3b82f6' }}>
          <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase' }}>TOPLAM SİPARİŞ</div>
          <div style={{ fontSize: '36px', fontWeight: '900', color: '#111827', marginTop: '10px' }}>
            {stats.totalOrders} <span style={{ fontSize: '16px', color: '#9ca3af', fontWeight: 'normal' }}>Adet</span>
          </div>
        </div>

      </div>

      {/* --- CANLI AKIŞ TABLOSU --- */}
      <div style={{ backgroundColor: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, color: '#111827' }}>⚡ Son Sipariş Hareketleri</h3>
          <span style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', backgroundColor: '#10b981', borderRadius: '50%', display: 'inline-block' }}></span>
            Canlı İzleniyor
          </span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            <tr>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>SAAT</th>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>İÇERİK</th>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>ÖDEME TÜRÜ</th>
              <th style={{ padding: '15px', textAlign: 'right', color: '#6b7280', fontSize: '12px' }}>TUTAR</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ padding: '30px', textAlign: 'center' }}>Veriler yükleniyor...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: '#9ca3af' }}>Henüz sipariş girilmedi. Kasa bekleniyor...</td></tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  {/* SAAT */}
                  <td style={{ padding: '15px', color: '#6b7280', fontWeight: 'bold' }}>
                    {formatTime(order.createdAt)}
                  </td>
                  
                  {/* İÇERİK (Ürün isimlerini yan yana yaz) */}
                  <td style={{ padding: '15px', color: '#111827' }}>
                    {order.items?.map(item => item.name).join(', ')}
                  </td>

                  {/* ÖDEME TÜRÜ */}
                  <td style={{ padding: '15px' }}>
                    <span style={{ 
                      padding: '4px 10px', 
                      borderRadius: '15px', 
                      fontSize: '11px', 
                      fontWeight: 'bold',
                      backgroundColor: order.paymentMethod === 'Nakit' ? '#d1fae5' : '#e0e7ff',
                      color: order.paymentMethod === 'Nakit' ? '#065f46' : '#3730a3'
                    }}>
                      {order.paymentMethod || 'Nakit'}
                    </span>
                  </td>

                  {/* TUTAR */}
                  <td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold', color: '#111827' }}>
                    {order.totalAmount} ₺
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}