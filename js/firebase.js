/* Firebase adapter. CDN dependency is loaded only after configuration is enabled.
   Personal data is stored as one private document per topic or expression item. */
window.SpokenFirebase = (() => {
  async function initialize(cfg) {
    if(!cfg.enabled||!cfg.firebase?.apiKey||!cfg.firebase?.projectId) return null;
    const base="https://www.gstatic.com/firebasejs/10.14.1/";
    const [app,auth,db]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
    const instance=app.initializeApp(cfg.firebase), session=auth.getAuth(instance), firestore=db.getFirestore(instance);
    const collection=uid=>db.collection(firestore,"users",uid,"records");
    const record=(uid,id)=>db.doc(firestore,"users",uid,"records",id);
    return {
      observeUser:fn=>auth.onAuthStateChanged(session,fn),
      observeRecords:(uid,fn,err)=>db.onSnapshot(collection(uid),snapshot=>fn(Object.fromEntries(snapshot.docs.map(d=>[d.id,d.data()]))),err),
      patch:(uid,id,fields)=>db.setDoc(record(uid,id),fields,{merge:true}),
      signIn:(email,password)=>auth.signInWithEmailAndPassword(session,email,password),
      signOut:()=>auth.signOut(session),
      reset:email=>auth.sendPasswordResetEmail(session,email)
    };
  }
  return {initialize};
})();
