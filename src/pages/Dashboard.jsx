import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 BU EKLENDİ
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, limit, Timestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { TEMA, SUBELER } from '../config';
import { 
  FaWallet, FaShoppingBasket, FaMotorcycle, FaFire, 
  FaClock, FaStore, FaChartLine 
} from 'react-icons/fa';

export default function Dashboard() {
  const { userSube, isGenelMerkez, currentUser } = useAuth();
  const navigate = useNavigate(); // 👈 YÖNLENDİRME ARACI TANIMLANDI
  
  // Şube Filtresi (Sadece Genel Merkez için)
  const [seciliSube, setSeciliSube] = useState("Hepsi");

  // İstatistikler
  const [stats, setStats] = useState({
    gunlukCiro: 0,
    toplamSiparis: 0,
    mutfaktaBekleyen: 0,
    yoldakiPaket: 0
  });

  const [sonSiparisler, setSonSiparisler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  // --- CANLI VERİ DİNLEME ---
  useEffect(() => {
    // Bugünün başlangıcı (Saat 00:00)
    const bugun = new Date();
    bugun.setHours(0,0,0,0);
    const firestoreBugun = Timestamp.fromDate(bugun);

    // Sorgu Hazırla: Bugünden sonraki siparişleri getir
    let q = query(
        collection(db, "siparisler"), 
        where("tarih", ">=", firestoreBugun),
        orderBy("tarih", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let tumSiparisler = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isGenelMerkez) {
          if (seciliSube !== "Hepsi") {
              tumSiparisler = tumSiparisler.filter(s => s.sube === seciliSube);
          }
      } else {
          tumSiparisler = tumSiparisler.filter(s => s.sube === userSube);
      }

      const ciro = tumSiparisler.reduce((acc, curr) => acc + Number(curr.tutar), 0);
      const mutfak = tumSiparisler.filter(s => s.durum === 'hazirlaniyor').length;
      const yolda = tumSiparisler.filter(s => s.durum === 'yolda').length;

      setStats({
        gunlukCiro: ciro,
        toplamSiparis: tumSiparisler.length,
        mutfaktaBekleyen: mutfak,
        yoldakiPaket: yolda
      });

      setSonSiparisler(tumSiparisler.slice(0, 6));
      setYukleniyor(false);
    });

    return () => unsubscribe();
  }, [seciliSube, isGenelMerkez, userSube]);

  return (
    <Layout>
      {/* ÜST BAŞLIK ALANI */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'30px' }}>
          <div>
              <h2 style={{ fontSize:'28px', fontWeight:'900', color: TEMA.textMain, margin:0 }}>
                  Hoşgeldin, {isGenelMerkez ? 'Patron' : userSube} 👋
              </h2>
              <p style={{ color: TEMA.textSoft, marginTop:'5px' }}>İşte dükkanın bugünkü durumu.</p>
          </div>

          {isGenelMerkez && (
             <div style={{ backgroundColor:'white', padding:'10px', borderRadius:'10px', boxShadow: TEMA.shadow, display:'flex', alignItems:'center', gap:'10px' }}>
                 <FaStore color={TEMA.primary} />
                 <select 
                    value={seciliSube} 
                    onChange={(e) => setSeciliSube(e.target.value)}
                    style={{ border:'none', fontWeight:'bold', outline:'none', fontSize:'14px', color: TEMA.textMain }}
                 >
                     <option value="Hepsi">Tüm Şubeler</option>
                     <option value={SUBELER.DEMET}>{SUBELER.DEMET}</option>
                     <option value={SUBELER.BAHCELI}>{SUBELER.BAHCELI}</option>
                 </select>
             </div>
          )}
      </div>

      {/* --- İSTATİSTİK KARTLARI --- */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'20px', marginBottom:'30px' }}>
          
          <StatKart 
              baslik="GÜNLÜK CİRO" 
              deger={`${stats.gunlukCiro.toLocaleString('tr-TR')} ₺`} 
              ikon={<FaWallet />} 
              renk={TEMA.success} 
          />

          <StatKart 
              baslik="TOPLAM ADİSYON" 
              deger={stats.toplamSiparis} 
              ikon={<FaShoppingBasket />} 
              renk={TEMA.primary} 
          />

          <StatKart 
              baslik="MUTFAKTA BEKLEYEN" 
              deger={stats.mutfaktaBekleyen} 
              ikon={<FaFire />} 
              renk={TEMA.danger} 
              animasyon={stats.mutfaktaBekleyen > 0} 
          />

          <StatKart 
              baslik="YOLDAKİ PAKET" 
              deger={stats.yoldakiPaket} 
              ikon={<FaMotorcycle />} 
              renk="#f59e0b" 
          />
      </div>

      {/* --- ALT BÖLÜM --- */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(400px, 1fr))', gap:'20px' }}>
          
          {/* SON SİPARİŞLER */}
          <div style={{ backgroundColor:'white', padding:'25px', borderRadius: TEMA.radius, boxShadow: TEMA.shadow, border:`1px solid ${TEMA.bgHover}` }}>
              <h3 style={{ marginTop:0, display:'flex', alignItems:'center', gap:'10px' }}>
                  <FaClock color={TEMA.textSoft} /> Son Hareketler (Canlı)
              </h3>
              
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                  {sonSiparisler.length === 0 ? (
                      <div style={{ color: TEMA.textSoft, padding:'20px', textAlign:'center' }}>Bugün henüz siftah yapılmadı. 😴</div>
                  ) : (
                      sonSiparisler.map((s) => (
                          <div key={s.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'15px', backgroundColor: TEMA.bgMain, borderRadius:'10px' }}>
                              <div style={{display:'flex', alignItems:'center', gap:'15px'}}>
                                  <div style={{ width:'40px', height:'40px', borderRadius:'50%', backgroundColor:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px' }}>
                                      {s.platform === 'Paket' ? '🛵' : '🍽️'}
                                  </div>
                                  <div>
                                      <div style={{ fontWeight:'bold', fontSize:'14px' }}>
                                          {s.sube} - {s.masa}
                                      </div>
                                      <div style={{ fontSize:'12px', color: TEMA.textSoft }}>
                                          {s.urunler.join(', ')}
                                      </div>
                                  </div>
                              </div>
                              <div style={{ textAlign:'right' }}>
                                  <div style={{ fontWeight:'900', color: TEMA.primary }}>{s.tutar} ₺</div>
                                  <div style={{ fontSize:'10px', color: TEMA.textSoft, textTransform:'uppercase' }}>{s.odemeTuru || 'NAKİT'}</div>
                              </div>
                          </div>
                      ))
                  )}
              </div>
          </div>

          {/* DUYURU / NOT ALANI */}
          <div style={{ backgroundColor: TEMA.primary, padding:'25px', borderRadius: TEMA.radius, boxShadow: TEMA.shadow, color:'white', display:'flex', flexDirection:'column', justifyContent:'center', position:'relative', overflow:'hidden' }}>
              <FaChartLine style={{ position:'absolute', right:'-20px', bottom:'-20px', fontSize:'150px', opacity:0.2 }} />
              <h2 style={{ margin:0, fontSize:'32px' }}>Hedef: %100 🚀</h2>
              <p style={{ opacity:0.9, fontSize:'18px', marginTop:'10px' }}>
                  Tüm şubeler tam gaz çalışıyor! Raporlar sekmesinden detaylı analiz yapabilirsin.
              </p>
              
              {/* --- GÜNCELLENEN BUTON --- */}
              <button 
                  onClick={() => navigate('/reports')} 
                  style={{ marginTop:'20px', padding:'12px 20px', backgroundColor:'white', color: TEMA.primary, border:'none', borderRadius:'8px', fontWeight:'bold', cursor:'pointer', width:'fit-content', zIndex:1 }}
              >
                  Raporlara Git
              </button>

          </div>
      </div>
    </Layout>
  );
}

// --- YARDIMCI KART ---
const StatKart = ({ baslik, deger, ikon, renk, animasyon }) => {
    return (
        <div style={{ 
            backgroundColor:'white', padding:'25px', borderRadius: TEMA.radius, 
            boxShadow: TEMA.shadow, borderLeft: `5px solid ${renk}`,
            display:'flex', alignItems:'center', justifyContent:'space-between',
            animation: animasyon ? 'pulse 2s infinite' : 'none'
        }}>
            <div>
                <div style={{ color: TEMA.textSoft, fontSize:'12px', fontWeight:'bold', textTransform:'uppercase', letterSpacing:'1px' }}>{baslik}</div>
                <div style={{ fontSize:'32px', fontWeight:'900', color: TEMA.textMain, marginTop:'5px' }}>{deger}</div>
            </div>
            <div style={{ fontSize:'30px', color: renk, opacity:0.8 }}>
                {ikon}
            </div>
            <style>{`
                @keyframes pulse {
                    0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
                    70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
                }
            `}</style>
        </div>
    )
}