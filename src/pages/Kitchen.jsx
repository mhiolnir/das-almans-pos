import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';
import { FaFire, FaCheck, FaClock, FaExclamationTriangle, FaUtensils } from 'react-icons/fa';

export default function Kitchen() {
  const { userSube } = useAuth();
  const [siparisler, setSiparisler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  // --- CANLI VERİ DİNLEME ---
  useEffect(() => {
    const q = query(
      collection(db, "siparisler"),
      where("sube", "==", userSube),
      where("durum", "==", "hazirlaniyor")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let gelenSiparisler = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Eskiden yeniye sırala
      gelenSiparisler.sort((a, b) => (a.tarih?.seconds || 0) - (b.tarih?.seconds || 0));

      setSiparisler(gelenSiparisler);
      setYukleniyor(false);
    });

    return () => unsubscribe();
  }, [userSube]);

  // --- SİPARİŞİ HAZIRLA (AKILLI FONKSİYON) ---
  const hazirEt = async (siparis) => {
    try {
        // EĞER PAKET İSE -> KURYEYE GİTSİN ("yolda")
        // EĞER MASA İSE  -> İŞLEM BİTSİN ("tamamlandi")
        
        const yeniDurum = siparis.platform === "Paket" ? "yolda" : "tamamlandi";
        
        await updateDoc(doc(db, "siparisler", siparis.id), {
            durum: yeniDurum
        });

    } catch (error) {
        console.error("Hata:", error);
        alert("Hata: " + error.message);
    }
  };

  const sureHesapla = (timestamp) => {
      if(!timestamp) return "Az önce";
      const fark = Date.now() - timestamp.toDate().getTime();
      const dakika = Math.floor(fark / 60000);
      return dakika < 1 ? "Az önce" : `${dakika} dk önce`;
  };

  return (
    <Layout>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, color: TEMA.danger, display:'flex', alignItems:'center', gap:'10px' }}>
            <FaFire /> MUTFAK EKRANI
        </h2>
        <div style={{fontSize:'18px', fontWeight:'bold', color: TEMA.textMain}}>
            Bekleyen: <span style={{color: TEMA.danger}}>{siparisler.length}</span>
        </div>
      </div>

      {yukleniyor && <div style={{textAlign:'center'}}>Yükleniyor...</div>}

      {!yukleniyor && siparisler.length === 0 && (
          <div style={{ textAlign:'center', padding:'50px', backgroundColor:'white', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}` }}>
              <h3 style={{color: TEMA.textSoft}}>Sipariş Yok, Her Şey Temiz! 🧹</h3>
          </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {siparisler.map((siparis) => {
            const sureDk = siparis.tarih ? Math.floor((Date.now() - siparis.tarih.toDate().getTime()) / 60000) : 0;
            const acilMi = sureDk > 15;
            const paketMi = siparis.platform === "Paket";

            return (
                <div key={siparis.id} style={{ 
                    backgroundColor: 'white', 
                    borderRadius: TEMA.radius, 
                    boxShadow: TEMA.shadow, 
                    border: acilMi ? `2px solid ${TEMA.danger}` : `1px solid ${TEMA.bgHover}`,
                    overflow: 'hidden',
                    display: 'flex', flexDirection: 'column'
                }}>
                    <div style={{ 
                        backgroundColor: acilMi ? TEMA.danger : (paketMi ? '#f97316' : TEMA.bgMain), 
                        color: acilMi || paketMi ? 'white' : TEMA.textMain,
                        padding: '15px', 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
                    }}>
                        <div style={{ fontWeight: 'bold', fontSize: '18px' }}>{siparis.masa}</div>
                        <div style={{ fontSize: '14px', display:'flex', alignItems:'center', gap:'5px', fontWeight:'bold' }}>
                            <FaClock /> {sureHesapla(siparis.tarih)}
                        </div>
                    </div>

                    <div style={{ padding: '20px', flex: 1 }}>
                        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '18px', fontWeight: '500' }}>
                            {siparis.urunler.map((urun, index) => (
                                <li key={index} style={{ marginBottom: '5px' }}>{urun}</li>
                            ))}
                        </ul>
                        {paketMi && (
                            <div style={{ marginTop:'15px', padding:'5px 10px', backgroundColor:'#fff7ed', color:'#c2410c', borderRadius:'5px', fontSize:'14px', fontWeight:'bold', display:'flex', alignItems:'center', gap:'5px' }}>
                                <FaExclamationTriangle /> PAKET SİPARİŞ
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => hazirEt(siparis)}
                        style={{ 
                            width: '100%', padding: '15px', border: 'none', 
                            backgroundColor: TEMA.success, color: 'white', 
                            fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                        }}
                    >
                        {paketMi ? <><FaUtensils /> HAZIR (KURYEYE VER)</> : <><FaCheck /> HAZIR (SERVİS ET)</>}
                    </button>
                </div>
            );
        })}
      </div>
    </Layout>
  );
}