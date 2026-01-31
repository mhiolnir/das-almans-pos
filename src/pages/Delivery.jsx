import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';
import { 
    FaMotorcycle, FaCheckCircle, FaMapMarkerAlt, FaClock, 
    FaMoneyBillWave, FaCreditCard, FaTicketAlt, FaTimes 
} from 'react-icons/fa';

export default function Delivery() {
  const { userSube } = useAuth();
  const [paketler, setPaketler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  // Modal Kontrolü
  const [modalAcik, setModalAcik] = useState(false);
  const [seciliPaketId, setSeciliPaketId] = useState(null);
  const [islemSuruyor, setIslemSuruyor] = useState(false);

  // --- CANLI VERİ (Sadece Yoldakiler) ---
  useEffect(() => {
    const q = query(
      collection(db, "siparisler"),
      where("sube", "==", userSube),
      where("durum", "==", "yolda")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let gelenler = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Eskiden yeniye sırala
      gelenler.sort((a, b) => (a.tarih?.seconds || 0) - (b.tarih?.seconds || 0));
      setPaketler(gelenler);
      setYukleniyor(false);
    });

    return () => unsubscribe();
  }, [userSube]);

  // --- 1. ADIM: BUTONA BASINCA MODAL AÇ ---
  const teslimSureciniBaslat = (id) => {
      setSeciliPaketId(id);
      setModalAcik(true);
  };

  // --- 2. ADIM: ÖDEME TÜRÜNÜ SEÇ VE KAPAT ---
  const islemiTamamla = async (odemeTuru) => {
    if (!seciliPaketId) return;
    setIslemSuruyor(true);

    try {
        // Hem durumu 'tamamlandi' yapıyoruz hem de kuryenin seçtiği 'odemeTuru'nu kaydediyoruz.
        // Böylece kasada yanlış girilse bile kurye doğrusunu işlemiş oluyor.
        await updateDoc(doc(db, "siparisler", seciliPaketId), {
            durum: "tamamlandi",
            odemeTuru: odemeTuru 
        });
        
        // Temizlik
        setModalAcik(false);
        setSeciliPaketId(null);
    } catch (error) {
        console.error(error);
        alert("Hata oluştu.");
    } finally {
        setIslemSuruyor(false);
    }
  };

  const sureHesapla = (timestamp) => {
    if(!timestamp) return "Az önce";
    const fark = Date.now() - timestamp.toDate().getTime();
    const dakika = Math.floor(fark / 60000);
    return `${dakika} dk`;
  };

  return (
    <Layout>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, color: '#f59e0b', display:'flex', alignItems:'center', gap:'10px' }}>
            <FaMotorcycle /> PAKET SERVİS
        </h2>
        <div style={{fontSize:'18px', fontWeight:'bold', color: TEMA.textMain}}>
            Yoldaki: <span style={{color: '#f59e0b'}}>{paketler.length}</span>
        </div>
      </div>

      {yukleniyor && <div style={{textAlign:'center'}}>Yükleniyor...</div>}

      {!yukleniyor && paketler.length === 0 && (
          <div style={{ textAlign:'center', padding:'50px', backgroundColor:'white', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}` }}>
              <div style={{fontSize:'50px', marginBottom:'20px'}}>🛵</div>
              <h3 style={{color: TEMA.textSoft}}>Teslim edilecek paket yok.</h3>
          </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {paketler.map((paket) => (
            <div key={paket.id} style={{ backgroundColor: 'white', borderRadius: TEMA.radius, boxShadow: TEMA.shadow, border: `2px solid #f59e0b`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                
                {/* BAŞLIK */}
                <div style={{ backgroundColor: '#f59e0b', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '18px' }}>SİPARİŞ FİŞİ</div>
                    <div style={{ fontSize: '14px', fontWeight:'bold' }}><FaClock /> {sureHesapla(paket.tarih)} önce</div>
                </div>

                {/* İÇERİK */}
                <div style={{ padding: '20px', flex: 1 }}>
                    <div style={{marginBottom:'15px', display:'flex', alignItems:'center', gap:'10px', color:TEMA.textSoft, borderBottom:`1px solid ${TEMA.bgHover}`, paddingBottom:'10px'}}>
                         <FaMapMarkerAlt color={TEMA.danger} /> 
                         <span style={{fontWeight:'bold', color:TEMA.textMain}}>
                             {paket.masa === "Paket" ? "Müşteri Adresi" : paket.masa}
                         </span> 
                    </div>

                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '16px', fontWeight: '500' }}>
                        {paket.urunler.map((urun, index) => (
                            <li key={index} style={{ marginBottom: '5px' }}>{urun}</li>
                        ))}
                    </ul>
                    
                    <div style={{marginTop:'20px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div style={{fontSize:'12px', color:TEMA.textSoft}}>TAHSİL EDİLECEK</div>
                        <div style={{fontWeight:'bold', fontSize:'22px', color:TEMA.success}}>
                            {paket.tutar} ₺ 
                        </div>
                    </div>
                </div>

                {/* BUTON (MODAL AÇAR) */}
                <button 
                    onClick={() => teslimSureciniBaslat(paket.id)}
                    style={{ width: '100%', padding: '18px', border: 'none', backgroundColor: TEMA.success, color: 'white', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                >
                    <FaCheckCircle /> TESLİM ET & KAPAT
                </button>
            </div>
        ))}
      </div>

      {/* --- ÖDEME TÜRÜ SEÇİM MODALI --- */}
      {modalAcik && (
        <div style={{ position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999 }}>
            <div style={{ backgroundColor:'white', padding:'30px', borderRadius:'20px', width:'90%', maxWidth:'400px', textAlign:'center', position:'relative' }}>
                
                <button onClick={() => setModalAcik(false)} style={{position:'absolute', top:'15px', right:'15px', background:'none', border:'none', fontSize:'20px', cursor:'pointer'}}><FaTimes/></button>
                
                <h2 style={{marginTop:0, marginBottom:'20px', color: TEMA.textMain}}>Ödeme Nasıl Alındı?</h2>
                <p style={{marginBottom:'20px', color: TEMA.textSoft}}>Lütfen kapıda aldığınız ödeme türünü seçin.</p>
                
                <div style={{display:'flex', flexDirection:'column', gap:'15px'}}>
                    <button 
                        onClick={() => islemiTamamla("nakit")} 
                        disabled={islemSuruyor}
                        style={{padding:'20px', borderRadius:'12px', border:'2px solid #bef264', backgroundColor:'#ecfccb', color:'#3f6212', fontWeight:'bold', fontSize:'18px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px'}}
                    >
                        <FaMoneyBillWave size={24} /> NAKİT
                    </button>

                    <button 
                        onClick={() => islemiTamamla("kredi_karti")} 
                        disabled={islemSuruyor}
                        style={{padding:'20px', borderRadius:'12px', border:'2px solid #93c5fd', backgroundColor:'#dbeafe', color:'#1e40af', fontWeight:'bold', fontSize:'18px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px'}}
                    >
                        <FaCreditCard size={24} /> POS CİHAZI
                    </button>

                    <button 
                        onClick={() => islemiTamamla("yemek_karti")} 
                        disabled={islemSuruyor}
                        style={{padding:'20px', borderRadius:'12px', border:'2px solid #f9a8d4', backgroundColor:'#fce7f3', color:'#9d174d', fontWeight:'bold', fontSize:'18px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px'}}
                    >
                        <FaTicketAlt size={24} /> YEMEK KARTI
                    </button>
                    
                    {/* Eğer zaten online ödendiyse diye bir seçenek (opsiyonel) */}
                    <button 
                        onClick={() => islemiTamamla("online")} 
                        disabled={islemSuruyor}
                        style={{padding:'15px', borderRadius:'12px', border:'none', backgroundColor:'#f3f4f6', color:'#6b7280', fontWeight:'bold', cursor:'pointer'}}
                    >
                        Zaten Ödenmiş (Online)
                    </button>
                </div>
            </div>
        </div>
      )}

    </Layout>
  );
}