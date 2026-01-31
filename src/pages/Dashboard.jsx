import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { FaWallet, FaShoppingBasket, FaFire, FaMotorcycle } from 'react-icons/fa';

export default function Dashboard() {
  // İSTATİSTİK VERİLERİ (Sayılar burada tutuluyor)
  const [stats, setStats] = useState({
    ciro: 0,
    toplamAdisyon: 0,
    mutfakBekleyen: 0,
    yoldakiPaket: 0
  });

  // TEK VE SABİT ŞUBE
  const SUBE_ADI = "Demetevler"; 

  useEffect(() => {
    async function verileriCek() {
      const bugun = new Date();
      bugun.setHours(0, 0, 0, 0); // Bu sabah 00:00

      // 1. SİPARİŞLERİ ÇEK (Sadece Demetevler ve Bugüne ait olanlar)
      const q = query(
        collection(db, 'orders'),
        where('sube', '==', SUBE_ADI),
        where('createdAt', '>=', bugun)
      );

      const querySnapshot = await getDocs(q);
      const orders = querySnapshot.docs.map(doc => doc.data());

      // 2. MATEMATİKSEL HESAPLAMALAR 🧮
      let gunlukCiro = 0;
      let mutfakSayisi = 0;
      let yoldaSayisi = 0;

      orders.forEach(order => {
        // Ciro Hesabı (İptal edilmemişler)
        if (order.status !== 'İptal') {
          gunlukCiro += Number(order.total || 0);
        }
        // Mutfak Sayısı
        if (order.status === 'Hazırlanıyor') {
            mutfakSayisi++;
        }
        // Yoldaki Kurye
        if (order.status === 'Yolda') {
            yoldaSayisi++;
        }
      });

      setStats({
        ciro: gunlukCiro,
        toplamAdisyon: orders.length,
        mutfakBekleyen: mutfakSayisi,
        yoldakiPaket: yoldaSayisi
      });
    }

    verileriCek();
    // Her 1 dakikada bir veriyi tazele
    const interval = setInterval(verileriCek, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Layout>
      {/* ÜST BAŞLIK - ARTIK DROPDOWN YOK, SABİT YAZI VAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>Hoşgeldin, Patron 👋</h1>
            <p style={{ color: '#666', marginTop: '5px' }}>İşte dükkanın bugünkü durumu.</p>
        </div>
        
        {/* SABİT ŞUBE ETİKETİ */}
        <div style={{ 
            backgroundColor: 'white', padding: '10px 20px', borderRadius: '10px', 
            boxShadow: '0 2px 5px rgba(0,0,0,0.05)', fontWeight: 'bold', color: '#10b981',
            border: '1px solid #e5e7eb'
        }}>
            📍 {SUBE_ADI} Şubesi
        </div>
      </div>

      {/* KARTLAR (Matematik burada işliyor) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        
        {/* CİRO KARTI */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', borderLeft: '5px solid #10b981', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div style={{ color: '#666', fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>GÜNLÜK CİRO</div>
                    <div style={{ fontSize: '32px', fontWeight: '900', marginTop: '5px', color: '#333' }}>{stats.ciro} ₺</div>
                </div>
                <FaWallet size={24} color="#10b981" />
            </div>
        </div>

        {/* TOPLAM ADİSYON */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', borderLeft: '5px solid #3b82f6', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div style={{ color: '#666', fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>TOPLAM ADİSYON</div>
                    <div style={{ fontSize: '32px', fontWeight: '900', marginTop: '5px', color: '#333' }}>{stats.toplamAdisyon}</div>
                </div>
                <FaShoppingBasket size={24} color="#3b82f6" />
            </div>
        </div>

        {/* MUTFAK */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', borderLeft: '5px solid #ef4444', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div style={{ color: '#666', fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>MUTFAKTA BEKLEYEN</div>
                    <div style={{ fontSize: '32px', fontWeight: '900', marginTop: '5px', color: '#333' }}>{stats.mutfakBekleyen}</div>
                </div>
                <FaFire size={24} color="#ef4444" />
            </div>
        </div>

        {/* YOLDA */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', borderLeft: '5px solid #f59e0b', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div style={{ color: '#666', fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>YOLDAKİ PAKET</div>
                    <div style={{ fontSize: '32px', fontWeight: '900', marginTop: '5px', color: '#333' }}>{stats.yoldakiPaket}</div>
                </div>
                <FaMotorcycle size={24} color="#f59e0b" />
            </div>
        </div>

      </div>
    </Layout>
  );
}