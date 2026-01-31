import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { TEMA, SUBELER } from '../config'; // Config'den Şube İsimlerini Çekiyoruz
import { useAuth } from '../contexts/AuthContext';
import { FaBuilding, FaWallet, FaArrowUp, FaChartPie, FaStoreAlt } from 'react-icons/fa';

export default function Branches() {
  const { isGenelMerkez } = useAuth();
  const [subeVerileri, setSubeVerileri] = useState({});
  const [genelToplam, setGenelToplam] = useState(0);

  useEffect(() => {
    // Tüm siparişleri dinle
    const q = query(collection(db, "siparisler"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => doc.data());
      
      // 1. Şablonu Oluştur (Veri olmasa bile kartlar görünsün diye)
      const ozet = {};
      ozet[SUBELER.DEMET] = { ciro: 0, siparis: 0 };
      ozet[SUBELER.BAHCELI] = { ciro: 0, siparis: 0 };

      let toplamCiro = 0;

      // 2. Siparişleri Hesapla
      orders.forEach(siparis => {
         // Siparişin şubesini al, eğer listede yoksa "Diğer" diye kaydet
         const subeAdi = siparis.sube || "Diğer";
         
         // Eğer bu şube şablonda yoksa (örn: test şubesi) onu da oluştur
         if (!ozet[subeAdi]) ozet[subeAdi] = { ciro: 0, siparis: 0 };
         
         ozet[subeAdi].ciro += Number(siparis.tutar);
         ozet[subeAdi].siparis += 1;
         toplamCiro += Number(siparis.tutar);
      });

      setGenelToplam(toplamCiro);
      setSubeVerileri(ozet);
    });

    return () => unsubscribe();
  }, []);

  // YETKİ KONTROLÜ (Sadece Patronlar Görebilir)
  if (!isGenelMerkez) {
    return (
        <Layout>
            <div style={{ 
                height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
                color: TEMA.textSoft, textAlign: 'center' 
            }}>
                <FaStoreAlt size={50} style={{ marginBottom: '20px', opacity: 0.2 }} />
                <h2 style={{ color: TEMA.danger }}>Yetkisiz Erişim</h2>
                <p>Bu sayfayı sadece Franchise Genel Merkezi görüntüleyebilir.</p>
            </div>
        </Layout>
    );
  }

  return (
    <Layout>
      {/* ÜST BAŞLIK */}
      <div style={{ marginBottom: '30px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
            <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, color: TEMA.textMain }}>Şube Yönetimi</h2>
            <p style={{ color: TEMA.textSoft, marginTop: '5px' }}>Franchise genel finansal durum özeti.</p>
        </div>
      </div>

      {/* GENEL TOPLAM KART (BÜYÜK) */}
      <div style={{ 
          backgroundColor: TEMA.primary, color:'white', padding:'40px', borderRadius: TEMA.radius, marginBottom:'40px', 
          boxShadow: '0 10px 30px -10px rgba(37, 99, 235, 0.5)', display:'flex', alignItems:'center', justifyContent:'space-between',
          position: 'relative', overflow: 'hidden'
      }}>
         {/* Arka Plan Dekoru */}
         <div style={{ position:'absolute', right:'-20px', bottom:'-20px', fontSize:'150px', opacity:0.1, transform:'rotate(-10deg)' }}><FaWallet /></div>
         
         <div style={{ position:'relative', zIndex:1 }}>
             <div style={{ fontSize:'16px', opacity:0.9, marginBottom:'10px', fontWeight:'500' }}>DAS FRANCHISE GENEL CİRO</div>
             <div style={{ fontSize:'48px', fontWeight:'900', letterSpacing:'-1px' }}>{genelToplam.toLocaleString('tr-TR')} ₺</div>
         </div>
         <div style={{ fontSize:'60px', opacity:0.3 }}><FaChartPie /></div>
      </div>

      {/* ŞUBE KARTLARI (GRID) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
         
         {/* DEMETEVLER KARTI */}
         <SubeKarti 
            ad="Demetevler Şubesi" 
            ciro={subeVerileri[SUBELER.DEMET]?.ciro || 0}
            siparis={subeVerileri[SUBELER.DEMET]?.siparis || 0}
            renk={TEMA.success}
            sahip="Berat Korkmaz, Muhammed Ergün"
         />

         {/* BAHÇELİEVLER KARTI */}
         <SubeKarti 
            ad="Bahçelievler Şubesi" 
            ciro={subeVerileri[SUBELER.BAHCELI]?.ciro || 0}
            siparis={subeVerileri[SUBELER.BAHCELI]?.siparis || 0}
            renk={TEMA.warning}
            sahip="M. Ergün, B. Korkmaz, Batuhan Çoban"
         />

         {/* DİĞER ŞUBELER VARSA BURAYA OTOMATİK DÜŞER */}
         {Object.keys(subeVerileri).map(key => {
             if (key !== SUBELER.DEMET && key !== SUBELER.BAHCELI) {
                 return (
                    <SubeKarti 
                        key={key}
                        ad={key + " (Diğer)"}
                        ciro={subeVerileri[key].ciro}
                        siparis={subeVerileri[key].siparis}
                        renk={TEMA.textSoft}
                        sahip="Bilinmiyor"
                    />
                 );
             }
         })}

      </div>
    </Layout>
  );
}

// --- ALT BİLEŞEN: ŞUBE KARTI ---
function SubeKarti({ ad, ciro, siparis, renk, sahip }) {
    // Ortalama sepet hesabı (Sıfıra bölünme hatasını önle)
    const ortalama = siparis > 0 ? (ciro / siparis).toFixed(0) : 0;

    return (
        <div style={{ 
            backgroundColor: 'white', borderRadius: TEMA.radius, border: `1px solid ${TEMA.bgHover}`, 
            padding:'25px', boxShadow: TEMA.shadow, position:'relative', overflow:'hidden',
            display: 'flex', flexDirection: 'column'
        }}>
            {/* Üst Çizgi */}
            <div style={{ position:'absolute', top:0, left:0, width:'100%', height:'5px', backgroundColor: renk }}></div>
            
            {/* Başlık ve Ciro */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'15px' }}>
                    <div style={{ backgroundColor: `${renk}20`, padding:'12px', borderRadius:'12px', color: renk, fontSize:'20px' }}>
                        <FaBuilding />
                    </div>
                    <div>
                        <h3 style={{ margin:0, fontSize:'18px', color: TEMA.textMain, fontWeight:'bold' }}>{ad}</h3>
                        <span style={{ fontSize:'12px', color: TEMA.success, display:'flex', alignItems:'center', gap:'4px', marginTop:'2px' }}>
                            <span style={{width:'8px', height:'8px', borderRadius:'50%', backgroundColor: TEMA.success, display:'inline-block'}}></span> Aktif
                        </span>
                    </div>
                </div>
                <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'24px', fontWeight:'bold', color: TEMA.textMain }}>{ciro.toLocaleString('tr-TR')} ₺</div>
                    <div style={{ fontSize:'12px', color: TEMA.success, display:'flex', alignItems:'center', justifyContent:'flex-end', gap:'3px' }}>
                        <FaArrowUp /> Ciro
                    </div>
                </div>
            </div>

            {/* İstatistik Kutucukları */}
            <div style={{ display:'flex', justifyContent:'space-between', padding:'15px', backgroundColor: TEMA.bgMain, borderRadius:'10px', marginBottom:'20px' }}>
                <div style={{ textAlign:'center', flex:1, borderRight:`1px solid ${TEMA.bgHover}` }}>
                    <div style={{ fontSize:'12px', color: TEMA.textSoft, marginBottom:'5px' }}>Toplam Sipariş</div>
                    <div style={{ fontWeight:'bold', color: TEMA.textMain, fontSize:'16px' }}>{siparis} Adet</div>
                </div>
                <div style={{ textAlign:'center', flex:1 }}>
                    <div style={{ fontSize:'12px', color: TEMA.textSoft, marginBottom:'5px' }}>Ortalama Sepet</div>
                    <div style={{ fontWeight:'bold', color: TEMA.textMain, fontSize:'16px' }}>{ortalama} ₺</div>
                </div>
            </div>

            {/* Sahipler */}
            <div style={{ marginTop:'auto', paddingTop:'15px', borderTop:`1px solid ${TEMA.bgHover}`, fontSize:'11px', color: TEMA.textSoft }}>
                <strong style={{ color: TEMA.textMain }}>Hissedarlar:</strong> {sahip}
            </div>
        </div>
    )
}