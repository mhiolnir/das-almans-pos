import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { TEMA, SUBELER } from '../config';
import { useAuth } from '../contexts/AuthContext';
import { FaWallet, FaChartPie, FaMoneyBillWave, FaCreditCard, FaTicketAlt, FaShoppingBag, FaMinusCircle, FaFilter, FaCalendarAlt, FaSearch } from 'react-icons/fa';

export default function Reports() {
  const { userSube, isGenelMerkez } = useAuth();
  
  // --- YENİ TARİH SİSTEMİ ---
  // Varsayılan olarak bugünün tarihini al (YYYY-MM-DD formatında)
  const bugunStr = new Date().toISOString().split('T')[0];
  
  const [baslangicTarihi, setBaslangicTarihi] = useState(bugunStr);
  const [bitisTarihi, setBitisTarihi] = useState(bugunStr);
  
  const [seciliSube, setSeciliSube] = useState(isGenelMerkez ? "Hepsi" : userSube);
  const [yukleniyor, setYukleniyor] = useState(false);

  // Veri State'i
  const [ozet, setOzet] = useState({
    toplamCiro: 0,
    nakitGelir: 0,
    kartGelir: 0,
    yemekKartGelir: 0,
    onlineGelir: 0,
    toplamGider: 0,
    netKasa: 0,
    siparisSayisi: 0
  });

  const [giderListesi, setGiderListesi] = useState([]);

  // --- HIZLI TARİH KISAYOLLARI ---
  const hizliTarihAyarla = (tip) => {
      const bugun = new Date();
      const tarihFormatla = (date) => date.toISOString().split('T')[0];

      if (tip === 'bugun') {
          setBaslangicTarihi(tarihFormatla(bugun));
          setBitisTarihi(tarihFormatla(bugun));
      } else if (tip === 'dun') {
          const dun = new Date(bugun);
          dun.setDate(dun.getDate() - 1);
          setBaslangicTarihi(tarihFormatla(dun));
          setBitisTarihi(tarihFormatla(dun));
      } else if (tip === 'buHafta') {
          // Haftanın başını bul (Pazartesi)
          const gun = bugun.getDay() || 7; 
          if(gun !== 1) bugun.setHours(-24 * (gun - 1)); 
          setBaslangicTarihi(tarihFormatla(bugun));
          setBitisTarihi(tarihFormatla(new Date())); // Bitiş bugündür
      } else if (tip === 'buAy') {
          const ayBasi = new Date(bugun.getFullYear(), bugun.getMonth(), 1);
          setBaslangicTarihi(tarihFormatla(ayBasi));
          setBitisTarihi(tarihFormatla(new Date()));
      } else if (tip === 'tumYil') {
          const yilBasi = new Date(bugun.getFullYear(), 0, 1);
          const yilSonu = new Date(bugun.getFullYear(), 11, 31);
          setBaslangicTarihi(tarihFormatla(yilBasi));
          setBitisTarihi(tarihFormatla(yilSonu));
      }
  };

  // --- VERİ ÇEKME FONKSİYONU ---
  useEffect(() => {
    const veriGetir = async () => {
      setYukleniyor(true);
      
      // Seçilen tarihleri Firestore Timestamp formatına çevir
      // Başlangıç: Seçilen günün 00:00:00 saati
      const start = new Date(baslangicTarihi);
      start.setHours(0,0,0,0);

      // Bitiş: Seçilen günün 23:59:59 saati
      const end = new Date(bitisTarihi);
      end.setHours(23,59,59,999);

      const firestoreStart = Timestamp.fromDate(start);
      const firestoreEnd = Timestamp.fromDate(end);

      // SORGULAR
      let qSiparis = query(collection(db, "siparisler"), where("tarih", ">=", firestoreStart), where("tarih", "<=", firestoreEnd));
      let qGider = query(collection(db, "giderler"), where("tarih", ">=", firestoreStart), where("tarih", "<=", firestoreEnd));

      const siparisSnapshot = await getDocs(qSiparis);
      const giderSnapshot = await getDocs(qGider);

      let hamSiparisler = siparisSnapshot.docs.map(d => d.data());
      let hamGiderler = giderSnapshot.docs.map(d => d.data());

      // ŞUBE FİLTRESİ
      const aktifSube = isGenelMerkez ? seciliSube : userSube;
      if (aktifSube !== "Hepsi") {
          hamSiparisler = hamSiparisler.filter(s => s.sube === aktifSube);
          hamGiderler = hamGiderler.filter(g => g.sube === aktifSube);
      }

      // HESAPLAMALAR
      let _ciro = 0, _nakit = 0, _kart = 0, _yemek = 0, _online = 0;

      hamSiparisler.forEach(s => {
          const tutar = Number(s.tutar);
          _ciro += tutar;
          if (s.odemeTuru === "nakit") _nakit += tutar;
          else if (s.odemeTuru === "kredi_karti") _kart += tutar;
          else if (s.odemeTuru === "yemek_karti") _yemek += tutar;
          else if (s.odemeTuru === "online") _online += tutar;
          else _nakit += tutar; // Varsayılan
      });

      let _toplamGider = 0;
      hamGiderler.forEach(g => _toplamGider += Number(g.tutar));

      setOzet({
          toplamCiro: _ciro,
          nakitGelir: _nakit,
          kartGelir: _kart,
          yemekKartGelir: _yemek,
          onlineGelir: _online,
          toplamGider: _toplamGider,
          netKasa: _nakit - _toplamGider,
          siparisSayisi: hamSiparisler.length
      });

      setGiderListesi(hamGiderler);
      setYukleniyor(false);
    };

    veriGetir();
  }, [baslangicTarihi, bitisTarihi, seciliSube, userSube, isGenelMerkez]);

  return (
    <Layout>
      
      {/* --- FİLTRE VE TARİH KONTROL PANELİ --- */}
      <div style={{ backgroundColor:'white', padding:'25px', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}`, marginBottom:'30px', boxShadow: TEMA.shadow }}>
         
         <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'20px'}}>
            
            {/* SOL: BAŞLIK VE ŞUBE SEÇİMİ */}
            <div>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: TEMA.textMain, display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' }}>
                    <FaChartPie /> Finansal Raporlar
                </h2>
                {isGenelMerkez && (
                    <div style={{display:'flex', alignItems:'center', gap:'10px', backgroundColor: TEMA.bgMain, padding:'5px 10px', borderRadius:'8px', width:'fit-content'}}>
                        <FaFilter color={TEMA.textSoft} />
                        <select 
                            value={seciliSube} 
                            onChange={(e) => setSeciliSube(e.target.value)}
                            style={{ padding:'5px', borderRadius:'5px', border:'none', backgroundColor:'transparent', fontWeight:'bold', color: TEMA.textMain, outline:'none' }}
                        >
                            <option value="Hepsi">TÜM ŞUBELER</option>
                            <option value={SUBELER.DEMET}>{SUBELER.DEMET}</option>
                            <option value={SUBELER.BAHCELI}>{SUBELER.BAHCELI}</option>
                        </select>
                    </div>
                )}
            </div>

            {/* SAĞ: TAKVİM SEÇİCİ */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'10px' }}>
                
                {/* Hızlı Kısayollar */}
                <div style={{ display:'flex', gap:'5px' }}>
                    <KisaYolBtn baslik="Bugün" onClick={() => hizliTarihAyarla('bugun')} />
                    <KisaYolBtn baslik="Dün" onClick={() => hizliTarihAyarla('dun')} />
                    <KisaYolBtn baslik="Bu Hafta" onClick={() => hizliTarihAyarla('buHafta')} />
                    <KisaYolBtn baslik="Bu Ay" onClick={() => hizliTarihAyarla('buAy')} />
                    <KisaYolBtn baslik="Tüm Yıl" onClick={() => hizliTarihAyarla('tumYil')} />
                </div>

                {/* Takvim Kutuları */}
                <div style={{ display:'flex', alignItems:'center', gap:'10px', backgroundColor: TEMA.bgMain, padding:'10px', borderRadius:'10px', border:`1px solid ${TEMA.bgHover}` }}>
                    <div style={{display:'flex', flexDirection:'column'}}>
                        <span style={{fontSize:'10px', fontWeight:'bold', color: TEMA.textSoft, marginLeft:'2px'}}>BAŞLANGIÇ</span>
                        <input 
                            type="date" 
                            value={baslangicTarihi} 
                            onChange={(e) => setBaslangicTarihi(e.target.value)}
                            style={{ padding:'8px', borderRadius:'6px', border:`1px solid ${TEMA.bgHover}`, fontWeight:'bold', color: TEMA.textMain }}
                        />
                    </div>
                    <div style={{fontWeight:'bold', color: TEMA.textSoft}}>-</div>
                    <div style={{display:'flex', flexDirection:'column'}}>
                        <span style={{fontSize:'10px', fontWeight:'bold', color: TEMA.textSoft, marginLeft:'2px'}}>BİTİŞ</span>
                        <input 
                            type="date" 
                            value={bitisTarihi} 
                            onChange={(e) => setBitisTarihi(e.target.value)}
                            style={{ padding:'8px', borderRadius:'6px', border:`1px solid ${TEMA.bgHover}`, fontWeight:'bold', color: TEMA.textMain }}
                        />
                    </div>
                    <button style={{ backgroundColor: TEMA.primary, color:'white', border:'none', padding:'10px 15px', borderRadius:'6px', cursor:'pointer', marginLeft:'10px' }}>
                        <FaSearch />
                    </button>
                </div>

            </div>
         </div>
      </div>

      {yukleniyor ? <div style={{textAlign:'center', padding:'50px'}}>Veriler Analiz Ediliyor...</div> : (
          <>
            {/* --- ÖZET KARTLARI --- */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <KucukKart baslik="TOPLAM CİRO" deger={`${ozet.toplamCiro.toLocaleString('tr-TR')} ₺`} renk={TEMA.primary} ikon={<FaWallet />} />
                
                <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: TEMA.radius, border: `2px solid ${TEMA.success}`, boxShadow: TEMA.shadow }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'15px', marginBottom:'10px' }}>
                        <div style={{ padding:'10px', borderRadius:'50%', backgroundColor:`${TEMA.success}20`, color: TEMA.success }}><FaMoneyBillWave size={24} /></div>
                        <div style={{ color: TEMA.textSoft, fontSize:'14px', fontWeight:'bold' }}>NET KASA (NAKİT)</div>
                    </div>
                    <div style={{ fontSize: '32px', fontWeight: '900', color: TEMA.textMain }}>{ozet.netKasa.toLocaleString('tr-TR')} ₺</div>
                    <div style={{ fontSize:'12px', color: TEMA.textSoft, marginTop:'5px' }}>
                        (Nakit: {ozet.nakitGelir}₺ - Gider: {ozet.toplamGider}₺)
                    </div>
                </div>

                <KucukKart baslik="TOPLAM GİDER" deger={`${ozet.toplamGider.toLocaleString('tr-TR')} ₺`} renk={TEMA.danger} ikon={<FaMinusCircle />} />
            </div>

            <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap:'30px' }}>
                
                {/* --- GELİR DAĞILIMI --- */}
                <div style={{ backgroundColor:'white', padding:'25px', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow }}>
                    <h3 style={{marginTop:0, marginBottom:'20px', borderBottom:`1px solid ${TEMA.bgHover}`, paddingBottom:'10px'}}>Gelir Dağılımı</h3>
                    <div style={{display:'flex', flexDirection:'column', gap:'15px'}}>
                        <Satir baslik="NAKİT" tutar={ozet.nakitGelir} renk={TEMA.success} ikon={<FaMoneyBillWave />} />
                        <Satir baslik="KREDİ KARTI" tutar={ozet.kartGelir} renk={TEMA.primary} ikon={<FaCreditCard />} />
                        <Satir baslik="YEMEK KARTI" tutar={ozet.yemekKartGelir} renk="#db2777" ikon={<FaTicketAlt />} />
                        <Satir baslik="ONLINE" tutar={ozet.onlineGelir} renk="#ea580c" ikon={<FaShoppingBag />} />
                        <div style={{borderTop:`2px dashed ${TEMA.bgHover}`, paddingTop:'10px', marginTop:'10px', display:'flex', justifyContent:'space-between', fontWeight:'bold', fontSize:'18px'}}>
                            <span>TOPLAM</span>
                            <span>{ozet.toplamCiro.toLocaleString('tr-TR')} ₺</span>
                        </div>
                    </div>
                </div>

                {/* --- GİDER LİSTESİ --- */}
                <div style={{ backgroundColor:'white', padding:'25px', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow }}>
                    <h3 style={{marginTop:0, marginBottom:'20px', borderBottom:`1px solid ${TEMA.bgHover}`, paddingBottom:'10px', color:TEMA.danger}}>Gider Dökümü</h3>
                    <div style={{display:'flex', flexDirection:'column', gap:'10px', maxHeight:'300px', overflowY:'auto'}}>
                        {giderListesi.length === 0 ? <div style={{color:TEMA.textSoft, textAlign:'center'}}>Seçili tarihte gider yok.</div> : 
                         giderListesi.map((g, i) => (
                            <div key={i} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px', backgroundColor:TEMA.bgMain, borderRadius:'8px'}}>
                                <div>
                                    <div style={{fontWeight:'bold', fontSize:'14px'}}>{g.kategori}</div>
                                    <div style={{fontSize:'12px', color:TEMA.textSoft}}>{g.aciklama} ({g.personel})</div>
                                </div>
                                <div style={{fontWeight:'bold', color:TEMA.danger}}>-{g.tutar} ₺</div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
          </>
      )}
    </Layout>
  );
}

// --- YARDIMCI BİLEŞENLER ---
const KisaYolBtn = ({ baslik, onClick }) => (
    <button onClick={onClick} style={{ fontSize:'12px', padding:'5px 10px', borderRadius:'15px', border:`1px solid ${TEMA.bgHover}`, backgroundColor:'white', cursor:'pointer', color: TEMA.textMain }}>
        {baslik}
    </button>
)

const KucukKart = ({ baslik, deger, renk, ikon }) => (
    <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: TEMA.radius, border: `1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow, display:'flex', alignItems:'center', gap:'15px' }}>
        <div style={{ padding:'15px', borderRadius:'50%', backgroundColor:`${renk}20`, color: renk, fontSize:'20px' }}>{ikon}</div>
        <div>
            <div style={{ color: TEMA.textSoft, fontSize:'13px', fontWeight:'bold' }}>{baslik}</div>
            <div style={{ fontSize: '28px', fontWeight: '900', color: TEMA.textMain }}>{deger}</div>
        </div>
    </div>
);

const Satir = ({ baslik, tutar, renk, ikon }) => (
    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div style={{display:'flex', alignItems:'center', gap:'10px', color:TEMA.textMain, fontWeight:'500'}}>
            <span style={{color:renk}}>{ikon}</span> {baslik}
        </div>
        <div style={{fontWeight:'bold'}}>{tutar.toLocaleString('tr-TR')} ₺</div>
    </div>
);