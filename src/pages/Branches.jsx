import Layout from '../components/Layout';
import { TEMA } from '../config';
import { FaStore, FaCheckCircle } from 'react-icons/fa';

export default function Branches() {
  return (
    <Layout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold' }}>Şube Yönetimi</h2>
        <p style={{ color: TEMA.textSoft }}>Tek yetkili şube aktif.</p>
      </div>

      <div style={{ 
          backgroundColor: 'white', padding: '30px', borderRadius: TEMA.radius, 
          border: `1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow, maxWidth: '500px' 
      }}>
          <div style={{display:'flex', alignItems:'center', gap:'20px'}}>
              <div style={{
                  padding:'20px', backgroundColor: TEMA.bgMain, borderRadius:'50%', 
                  color: TEMA.primary, fontSize:'30px'
              }}>
                  <FaStore />
              </div>
              <div>
                  <h3 style={{margin:0, fontSize:'22px', fontWeight:'bold'}}>Demetevler Şubesi (Merkez)</h3>
                  <div style={{color: TEMA.success, fontWeight:'bold', marginTop:'5px', display:'flex', alignItems:'center', gap:'5px'}}>
                      <FaCheckCircle /> Şu An Aktif
                  </div>
              </div>
          </div>
      </div>
    </Layout>
  );
}