export const SAVE_KEY='iron-wilds-save',BACKUP_KEY='iron-wilds-save-backup';
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
/** Each localStorage replacement is atomic; a failed backup never invalidates the new save. */
export class SaveStore<T> {
 constructor(public storage:()=>Store,public valid:(raw:unknown)=>raw is T){}
 parse(text:string|null):T|undefined {try{const raw=JSON.parse(text||'null');return this.valid(raw)?raw:undefined;}catch{return undefined;}}
 load(){const store=this.storage(),primary=this.parse(store.getItem(SAVE_KEY));if(primary)return {state:primary,recovered:false};const backup=this.parse(store.getItem(BACKUP_KEY));if(backup)return {state:backup,recovered:true};throw Error('No valid save');}
 write(text:string){if(!this.parse(text))throw Error('Invalid save');const store=this.storage(),previous=store.getItem(SAVE_KEY),old=this.parse(previous);try{store.setItem(SAVE_KEY,text);}catch(error){if(!old||(error as {name?:string})?.name!=='QuotaExceededError')throw error;store.removeItem(BACKUP_KEY);store.setItem(SAVE_KEY,text);}
  if(old&&previous!==text){try{store.setItem(BACKUP_KEY,previous!);}catch{/* Current primary remains valid even when browser quota cannot hold two copies. */}}
  return {backup:!!this.parse(store.getItem(BACKUP_KEY))};
 }
}
