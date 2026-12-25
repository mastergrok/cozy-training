import {createRoot} from 'react-dom/client';
import {App} from './App';
import {isFr,setFr,unset} from './lib/i18n';
import './fonts.css';
import './styles.css';
// La page de configuration s’ouvre en français la première fois
if(unset()&&location.hash.startsWith('#setup='))setFr(true);else document.documentElement.lang=isFr()?'fr':'zh-Hant-TW';
createRoot(document.getElementById('root')!).render(<App/>);
