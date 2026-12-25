import {useEffect,useState,type ReactNode} from 'react';
import {Logo} from '../ui/Logo';
import {isFr,setFr,t} from '../lib/i18n';
import {DATA,Fail,OWNER,readContent,saveVault,signIn,type Keys} from '../lib/repo';
export const Lang=({onChange}:{onChange:()=>void})=><button type="button" className="lang" lang={isFr()?'zh-Hant':'fr'} onClick={()=>{setFr(!isFr());onChange()}}>{isFr()?'中文':'Français'}</button>;
export const Gate=({children,onLang}:{children:ReactNode;onLang:()=>void})=><div className="gate"><div className="gate-photo"><img src="./studio.jpg" alt="" width="812" height="992"/></div><div className="gate-side"><div className="gate-top"><Lang onChange={onLang}/></div><div className="gate-body"><Logo width={190}/>{children}</div></div></div>;
const why=(e:unknown)=>{const c=e instanceof Fail?e.code:'net';return c==='bad'?t('帳號或密碼不對，請再試一次。','Identifiant ou mot de passe incorrect.'):c==='novault'?t('還沒有設定帳號密碼。請管理的人打開設定連結。','L’accès n’est pas encore créé. Il faut d’abord ouvrir le lien de configuration.'):c==='token'?t('GitHub 不接受這把金鑰。確認選了 cozy-training-data，而且 Contents 是 Read and write。','GitHub refuse cette clé. Vérifie qu’elle vise cozy-training-data, avec Contents en Read and write.'):t('連不上網路，請檢查連線後再試。','Pas de connexion. Vérifie le réseau, puis réessaie.')};

export function Login({onDone}:{onDone:(k:Keys)=>Promise<void>}){
  const[id,setId]=useState(''),[pw,setPw]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[see,setSee]=useState(false);
  return <form onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);setErr('');try{await onDone(await signIn(id,pw))}catch(x){setErr(why(x));setBusy(false)}}}>
    <h1>{t('師資訓練','Formation des profs')}</h1><p className="soft">{t('大家用同一組帳號密碼。登入一次，這台裝置就會記住。','Un seul identifiant pour toute l’équipe. Une fois connecté, l’appareil s’en souvient.')}</p>
    <label>{t('帳號','Identifiant')}<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={id} onChange={e=>setId(e.target.value)}/></label>
    <label>{t('密碼','Mot de passe')}<span className="pw"><input name="password" type={see?'text':'password'} autoComplete="current-password" required value={pw} onChange={e=>setPw(e.target.value)}/><button type="button" className="text" onClick={()=>setSee(!see)}>{see?t('隱藏','Masquer'):t('顯示','Afficher')}</button></span></label>
    {err&&<p className="err" role="alert">{err}</p>}
    <button className="go" disabled={busy}>{busy?t('登入中…','Connexion…'):t('登入','Se connecter')}</button></form>}

const PAT=`https://github.com/settings/personal-access-tokens/new?name=Cozy+Training&description=training.cozypilates.net&target_name=${OWNER}&expires_in=none&contents=write`;
export function Setup({k,known,onDone}:{k:string;known?:string;onDone:(k:Keys)=>Promise<void>}){
  const[ok,setOk]=useState<boolean|null>(null),[id,setId]=useState(''),[pw,setPw]=useState(''),[tk,setTk]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{readContent(k).then(()=>setOk(true),()=>setOk(false))},[k]);
  if(ok===false)return <div><h1>{t('連結不完整','Lien incomplet')}</h1><p>{t('請重新複製整條設定連結，再打開一次。','Copie le lien de configuration en entier, puis ouvre-le à nouveau.')}</p></div>;
  const short=pw.length>0&&pw.length<12;
  return <form className="setup" onSubmit={async e=>{e.preventDefault();if(busy||pw.length<12)return;setBusy(true);setErr('');const keys={k,t:(known||tk).trim()};try{await saveVault(id,pw,keys);await onDone(keys)}catch(x){setErr(why(x));setBusy(false)}}}>
    <h1>{known?t('更改帳號密碼','Changer l’accès'):t('設定網站','Configurer le site')}</h1>
    <p className="soft">{t('這組帳號密碼給所有老師共用。','Cet identifiant et ce mot de passe seront les mêmes pour toute l’équipe.')}</p>
    <label>{t('帳號','Identifiant')}<input autoComplete="username" autoCapitalize="none" spellCheck={false} required value={id} onChange={e=>setId(e.target.value)}/></label>
    <label>{t('密碼','Mot de passe')}<input autoComplete="new-password" required minLength={12} value={pw} onChange={e=>setPw(e.target.value)} aria-describedby="pwh"/><small id="pwh" className={short?'err':''}>{t('至少 12 個字。三、四個不相關的詞最安全。','12 caractères minimum. Le plus sûr : trois ou quatre mots sans rapport entre eux.')}</small></label>
    {!known&&<fieldset><legend>{t('GitHub 金鑰','Clé GitHub')}</legend><p>{t('網站用這把金鑰儲存進度。它只能寫入','Le site s’en sert pour enregistrer le suivi. Elle ne donne accès qu’à')} <b>{DATA}</b>{t('。','.')}</p>
      <ol><li><a href={PAT} target="_blank" rel="noreferrer">{t('打開 GitHub 的金鑰頁面','Ouvrir la page des clés GitHub')}</a>{t('，大部分已經填好。','. Presque tout est déjà rempli.')}</li><li>{t('Repository access 選 Only select repositories，再選','Dans Repository access, choisir Only select repositories, puis')} <b>{DATA}</b>{t('。','.')}</li><li>{t('按 Generate token，複製金鑰，貼到下面。','Cliquer sur Generate token, copier la clé et la coller ici.')}</li></ol>
      <label>{t('金鑰','Clé')}<input type="password" autoComplete="off" required placeholder="github_pat_…" value={tk} onChange={e=>setTk(e.target.value)}/></label></fieldset>}
    {err&&<p className="err" role="alert">{err}</p>}
    <button className="go" disabled={busy||ok===null||short}>{busy?t('儲存中…','Enregistrement…'):known?t('儲存新的帳號密碼','Enregistrer le nouvel accès'):t('儲存並打開網站','Enregistrer et ouvrir le site')}</button></form>}
