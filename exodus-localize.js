/* EXODUS language preferences and public content translation. Does not translate user-entered data. */
(() => {
const allowed=['en','de','it','fr','ar'];
const translations = {
'Home':['Startseite','Home'], 'Divisions':['Geschäftsbereiche','Divisioni'], 'Knowledge':['Wissen','Conoscenze'], 'Partnerships':['Partnerschaften','Partnership'], 'Trade insights':['Handelswissen','Approfondimenti commerciali'], 'Track order':['Sendung verfolgen','Traccia ordine'], 'Login or register':['Anmelden oder registrieren','Accedi o registrati'], 'Request a quote':['Angebot anfragen','Richiedi un preventivo'], 'Menu':['Menü','Menu'], 'Language':['Sprache','Lingua'], 'Trade without':['Handel ohne','Commercio senza'], 'borders.':['Grenzen.','confini.'], 'Medical. Food. Sports. One international trade desk.':['Medizin. Lebensmittel. Sport. Eine internationale Handelsplattform.','Medicina. Alimentari. Sport. Un unico centro commerciale internazionale.'], 'Explore divisions':['Geschäftsbereiche entdecken','Esplora le divisioni'], 'Connecting markets, delivering opportunities':['Märkte verbinden, Chancen eröffnen','Collegare mercati, creare opportunità'], 'Our portfolio':['Unser Portfolio','Il nostro portafoglio'], 'Three distinct':['Drei verschiedene','Tre mondi'], 'worlds.':['Welten.','distinti.'], 'Browse products, compare specifications and request a quote.':['Produkte entdecken, Spezifikationen vergleichen und ein Angebot anfragen.','Esplora i prodotti, confronta le specifiche e richiedi un preventivo.'], 'Trade with clarity':['Handel mit Klarheit','Commercio trasparente'], 'From requirement':['Von der Anfrage','Dalla richiesta'], 'to delivery.':['bis zur Lieferung.','alla consegna.'], 'Your next trading partner':['Ihr nächster Handelspartner','Il tuo prossimo partner commerciale'], "Let's connect":['Gemeinsam','Colleghiamo'], 'markets.':['Märkte verbinden.','i mercati.'], 'Start an enquiry':['Anfrage starten','Avvia una richiesta'], 'Copy email':['E-Mail kopieren','Copia email'], 'Admin desk':['Verwaltung','Amministrazione'], 'Product specifications and availability subject to confirmation.':['Produktspezifikationen und Verfügbarkeit vorbehaltlich Bestätigung.','Specifiche e disponibilità dei prodotti soggette a conferma.'], 'Back to top':['Nach oben','Torna in alto'], 'Pakistan · Europe · Ghana':['Pakistan · Europa · Ghana','Pakistan · Europa · Ghana'], 'Previous':['Zurück','Precedente'], 'Next':['Weiter','Avanti'], 'Search':['Suchen','Cerca'], 'Explore':['Entdecken','Esplora'], 'Read guide':['Leitfaden lesen','Leggi la guida'], 'All':['Alle','Tutti'], 'Trade Insights':['Handelswissen','Approfondimenti commerciali'], 'Knowledge center':['Wissenszentrum','Centro conoscenze'], 'Track your order':['Bestellung verfolgen','Traccia il tuo ordine'], 'Trade resources':['Handelsressourcen','Risorse commerciali'], 'Beyond the catalogue.':['Mehr als ein Katalog.','Oltre il catalogo.'], 'Sources & further reading':['Quellen und weiterführende Informationen','Fonti e approfondimenti'], 'Sources and further reading are listed below.':['Quellen und weiterführende Informationen finden Sie unten.','Le fonti e gli approfondimenti sono elencati di seguito.'],
'EXODUS Freiburg — Clean & Green Services':['EXODUS Freiburg — Reinigungs- und Gartenservice','EXODUS Freiburg — Servizi di pulizia e giardinaggio'], 'Cleaning, property care and gardening in Freiburg. Connect with the local service team.':['Reinigung, Objektpflege und Gartenservice in Freiburg. Kontaktieren Sie das Team vor Ort.','Pulizia, cura degli immobili e giardinaggio a Friburgo. Contatta il team locale.'], 'Social channels':['Soziale Kanäle','Canali social'], 'Start a WhatsApp chat':['WhatsApp-Chat starten','Avvia una chat WhatsApp'], 'Profile not yet confirmed':['Profil noch nicht bestätigt','Profilo non ancora confermato'], 'Social profile links will be added when confirmed by the team.':['Social-Media-Links werden nach Bestätigung durch das Team ergänzt.','I collegamenti ai profili social verranno aggiunti dopo la conferma del team.'], 'Freiburg service contact':['Kontakt zum Freiburger Serviceteam','Contatto servizi di Friburgo'], 'Freiburg service contact only; separate from international trade enquiries.':['Nur Kontakt für den Freiburger Service, getrennt von internationalen Handelsanfragen.','Contatto esclusivo per i servizi di Friburgo, distinto dalle richieste commerciali internazionali.'],
'My account':['Mein Konto','Il mio account'],'Your EXODUS account':['Ihr EXODUS-Konto','Il tuo account EXODUS'],'Your trade account':['Ihr Handelskonto','Il tuo account commerciale'],'Welcome to EXODUS.':['Willkommen bei EXODUS.','Benvenuto in EXODUS.'],'Login':['Anmelden','Accedi'],'Register':['Registrieren','Registrati'],'Full name':['Vollständiger Name','Nome completo'],'Email address':['E-Mail-Adresse','Indirizzo email'],'Password':['Passwort','Password'],'Create account':['Konto erstellen','Crea account'],'Send reset link':['Link zum Zurücksetzen senden','Invia link di ripristino'],'Forgot password?':['Passwort vergessen?','Password dimenticata?'],'Return to login':['Zur Anmeldung','Torna all’accesso'],'or continue with':['oder weiter mit','oppure continua con'],'Google':['Google','Google'],'GitHub':['GitHub','GitHub'],'Sign out':['Abmelden','Esci'],'Your account':['Ihr Konto','Il tuo account'],'Your order & product history':['Ihre Bestell- und Produkthistorie','Cronologia di ordini e prodotti'],'Refresh history':['Verlauf aktualisieren','Aggiorna cronologia'],'Loading your history…':['Verlauf wird geladen…','Caricamento cronologia…'],'Start order request':['Bestellanfrage starten','Avvia richiesta d’ordine'],'No requests yet. Explore the catalogue or request a quote.':['Noch keine Anfragen. Entdecken Sie den Katalog oder fragen Sie ein Angebot an.','Nessuna richiesta. Esplora il catalogo o richiedi un preventivo.'],'Payment & invoice':['Zahlung und Rechnung','Pagamento e fattura'],'Payment verified':['Zahlung bestätigt','Pagamento verificato'],'Awaiting verified payment':['Zahlungsbestätigung ausstehend','In attesa di pagamento verificato'],'Confirm package receipt':['Paketerhalt bestätigen','Conferma ricezione pacco'],'Package condition':['Paketstatus','Condizioni del pacco'],'Select the actual condition':['Tatsächlichen Zustand auswählen','Seleziona le condizioni effettive'],'Received in good condition':['In gutem Zustand erhalten','Ricevuto in buone condizioni'],'Received with damage, shortage or another issue':['Mit Schaden, Fehlmenge oder anderem Problem erhalten','Ricevuto con danni, mancanze o altri problemi'],'Notes (required if there is an issue)':['Hinweise (bei Problemen erforderlich)','Note (obbligatorie in caso di problemi)'],'Confirm package received':['Paketerhalt bestätigen','Conferma pacco ricevuto'],'View tracking, payment & receipt':['Sendung, Zahlung und Empfang ansehen','Visualizza tracciamento, pagamento e ricezione'],'Hide tracking':['Sendungsverfolgung ausblenden','Nascondi tracciamento'],'Request received':['Anfrage erhalten','Richiesta ricevuta'],'Awaiting confirmation':['Bestätigung ausstehend','In attesa di conferma'],'Confirmed':['Bestätigt','Confermato'],'Processing':['In Bearbeitung','In elaborazione'],'Dispatched':['Versandt','Spedito'],'In transit':['Unterwegs','In transito'],'Delivered':['Zugestellt','Consegnato'],'Please wait…':['Bitte warten…','Attendi…'],'Loading account…':['Konto wird geladen…','Caricamento account…'],'Use at least 12 characters. Never reuse a password from another site.':['Verwenden Sie mindestens 12 Zeichen. Verwenden Sie niemals ein Passwort einer anderen Website erneut.','Usa almeno 12 caratteri. Non riutilizzare mai password di altri siti.'],'Email and password sign-in is awaiting setup. You can continue securely with Google or GitHub.':['Die Anmeldung mit E-Mail und Passwort wird noch eingerichtet. Sie können sich sicher mit Google oder GitHub anmelden.','L’accesso con email e password è in configurazione. Puoi continuare in sicurezza con Google o GitHub.']

};
const fixed={
'Surgical instruments':['Chirurgische Instrumente','Strumenti chirurgici','Instruments chirurgicaux','الأدوات الجراحية'],
'Medical division':['Medizinischer Bereich','Divisione medica','Division médicale','القسم الطبي'],
'Surgical, dental and clinical supply for institutional buyers.':['Chirurgischer, zahnmedizinischer und klinischer Bedarf für institutionelle Einkäufer.','Forniture chirurgiche, dentali e cliniche per acquirenti istituzionali.','Fournitures chirurgicales, dentaires et cliniques pour acheteurs institutionnels.','مستلزمات جراحية وأسنان وسريرية للمشترين المؤسسيين.'],
'Spices & agriculture':['Gewürze und Landwirtschaft','Spezie e agricoltura','Épices et agriculture','التوابل والزراعة'],
'Foods division':['Lebensmittelbereich','Divisione alimentare','Division alimentaire','قسم الأغذية'],
'Whole spices, signature blends and aromatic rice.':['Ganze Gewürze, ausgewählte Mischungen und aromatischer Reis.','Spezie intere, miscele speciali e riso aromatico.','Épices entières, mélanges de spécialité et riz aromatique.','توابل كاملة وخلطات مميزة وأرز عطري.'],
'Sports goods':['Sportartikel','Articoli sportivi','Articles de sport','السلع الرياضية'],
'Sports division':['Sportbereich','Divisione sportiva','Division sportive','القسم الرياضي'],
'Equipment, apparel and wholesale team collections.':['Ausrüstung, Bekleidung und Mannschaftskollektionen im Großhandel.','Attrezzature, abbigliamento e collezioni per squadre all’ingrosso.','Équipements, vêtements et collections d’équipe en gros.','معدات وملابس ومجموعات فرق بالجملة.'],
'Explore collection':['Kollektion entdecken','Esplora la collezione','Explorer la collection','استكشف المجموعة'],
'Precision in the details. Passion in the journey. Soul in every discovery.':['Präzision im Detail. Leidenschaft auf dem Weg. Seele in jeder Entdeckung.','Precisione nei dettagli. Passione nel percorso. Anima in ogni scoperta.','Précision dans les détails. Passion dans le parcours. Une âme dans chaque découverte.','دقة في التفاصيل. شغف في الرحلة. روح في كل اكتشاف.'],
'EXODUS philosophy':['EXODUS-Philosophie','Filosofia EXODUS','Philosophie EXODUS','فلسفة إكسودوس'],
'Editorial quote':['Redaktionelles Zitat','Citazione editoriale','Citation éditoriale','اقتباس تحريري'],
'From your specifications to confirmed shipment updates.':['Von Ihren Spezifikationen bis zu bestätigten Versandinformationen.','Dalle specifiche agli aggiornamenti di spedizione confermati.','De vos spécifications aux mises à jour d’expédition confirmées.','من مواصفاتك إلى تحديثات الشحن المؤكدة.'],
'Discuss your requirements':['Anforderungen besprechen','Discuti le tue esigenze','Discuter de vos besoins','ناقش متطلباتك'],
'Specify product, quantity, purpose and destination.':['Geben Sie Produkt, Menge, Zweck und Zielort an.','Indica prodotto, quantità, finalità e destinazione.','Précisez le produit, la quantité, l’usage et la destination.','حدد المنتج والكمية والغرض والوجهة.'],
'Confirm quotation':['Angebot bestätigen','Conferma il preventivo','Confirmer le devis','أكد عرض السعر'],
'Review availability, agreed specifications, freight and written terms.':['Verfügbarkeit, vereinbarte Spezifikationen, Fracht und schriftliche Bedingungen prüfen.','Verifica disponibilità, specifiche concordate, trasporto e condizioni scritte.','Vérifiez la disponibilité, les spécifications convenues, le fret et les conditions écrites.','راجع التوفر والمواصفات المتفق عليها والشحن والشروط المكتوبة.'],
'Track fulfillment':['Auftragsabwicklung verfolgen','Segui l’evasione','Suivre le traitement','تابع تنفيذ الطلب'],
'Receive an order reference and follow confirmed status updates.':['Erhalten Sie eine Bestellreferenz und verfolgen Sie bestätigte Statusmeldungen.','Ricevi un riferimento d’ordine e segui gli aggiornamenti di stato confermati.','Recevez une référence de commande et suivez les mises à jour confirmées.','احصل على مرجع الطلب وتابع تحديثات الحالة المؤكدة.'],
'Target trade corridor':['Geplanter Handelskorridor','Corridoio commerciale di riferimento','Corridor commercial cible','الممر التجاري المستهدف'],
'Connecting':['Wir verbinden','Collegare','Relier','نربط'],
"Let's connect":['Wir verbinden','Colleghiamo','Relions','لنربط'],
'markets.':['Märkte.','i mercati.','les marchés.','الأسواق.'],
'Pakistan':['Pakistan','Pakistan','Pakistan','باكستان'],
'Europe':['Europa','Europa','Europe','أوروبا'],
'Ghana':['Ghana','Ghana','Ghana','غانا'],
'Illustrative sourcing and market corridor. Actual routes, partners and shipment details are confirmed for each order.':['Beispielhafter Beschaffungs- und Marktkorridor. Tatsächliche Routen, Partner und Versanddetails werden für jede Bestellung bestätigt.','Corridoio illustrativo di approvvigionamento e mercato. Rotte, partner e dettagli di spedizione effettivi sono confermati per ogni ordine.','Corridor d’approvisionnement et de marché illustratif. Les itinéraires, partenaires et détails d’expédition réels sont confirmés pour chaque commande.','ممر توضيحي للتوريد والأسواق. يتم تأكيد المسارات والشركاء وتفاصيل الشحن الفعلية لكل طلب.'],
'Product education, care guides and recipes.':['Produktwissen, Pflegehinweise und Rezepte.','Informazioni sui prodotti, guide alla cura e ricette.','Information sur les produits, guides d’entretien et recettes.','التثقيف حول المنتجات وأدلة العناية والوصفات.'],
'Market research, import guides and landed-cost planning.':['Marktforschung, Importleitfäden und Planung der Einstandskosten.','Ricerche di mercato, guide all’importazione e pianificazione dei costi.','Études de marché, guides d’importation et planification des coûts.','أبحاث السوق وأدلة الاستيراد وتخطيط التكلفة عند الوصول.'],
'See confirmed progress and shipment updates.':['Bestätigten Fortschritt und Versandinformationen ansehen.','Visualizza i progressi confermati e gli aggiornamenti di spedizione.','Consultez l’avancement confirmé et les mises à jour d’expédition.','اطلع على التقدم المؤكد وتحديثات الشحن.'],
'Waterfront skyline at dusk':['Uferpromenade bei Sonnenuntergang','Skyline sul lungomare al tramonto','Horizon du front de mer au crépuscule','أفق الواجهة البحرية عند الغسق'],
'Freiburg service social channels':['Soziale Kanäle des Freiburger Service','Canali social dei servizi di Friburgo','Réseaux sociaux des services de Fribourg','قنوات التواصل لخدمات فرايبورغ'],
'Toggle menu':['Menü umschalten','Apri o chiudi il menu','Ouvrir ou fermer le menu','فتح أو إغلاق القائمة'],
'INTERNATIONAL':['INTERNATIONAL','INTERNATIONAL','INTERNATIONAL','INTERNATIONAL'],
'EXODUS International — Connecting markets':['EXODUS International — Märkte verbinden','EXODUS International — Collegare i mercati','EXODUS International — Relier les marchés','إكسودوس الدولية — ربط الأسواق'],
'Learn before you buy.':['Vor dem Kauf informieren.','Informati prima di acquistare.','Informez-vous avant d’acheter.','تعلم قبل الشراء.'],
'First aid, recipes and sportswear guides.':['Erste Hilfe, Rezepte und Sportbekleidungsratgeber.','Primo soccorso, ricette e guide all’abbigliamento sportivo.','Premiers secours, recettes et guides de vêtements de sport.','الإسعافات الأولية والوصفات وأدلة الملابس الرياضية.'],
'First Aid & Surgical Knowledge':['Erste Hilfe und chirurgisches Wissen','Primo soccorso e conoscenze chirurgiche','Premiers secours et connaissances chirurgicales','الإسعافات الأولية والمعرفة الجراحية'],
'Recipes & Spice Knowledge':['Rezepte und Gewürzwissen','Ricette e conoscenza delle spezie','Recettes et connaissance des épices','الوصفات ومعرفة التوابل'],
'Track your order.':['Bestellung verfolgen.','Segui il tuo ordine.','Suivez votre commande.','تتبع طلبك.'],
'Order transparency':['Bestelltransparenz','Trasparenza degli ordini','Transparence des commandes','شفافية الطلبات'],
'Order reference':['Bestellreferenz','Riferimento ordine','Référence de commande','مرجع الطلب'],
'Order email':['Bestell-E-Mail','Email dell’ordine','E-mail de commande','البريد الإلكتروني للطلب'],
'Already received your package?':['Haben Sie Ihr Paket bereits erhalten?','Hai già ricevuto il pacco?','Avez-vous déjà reçu votre colis ?','هل استلمت طردك بالفعل؟'],
'Sign in to confirm receipt and condition.':['Melden Sie sich an, um Empfang und Zustand zu bestätigen.','Accedi per confermare ricezione e condizioni.','Connectez-vous pour confirmer la réception et l’état.','سجل الدخول لتأكيد الاستلام والحالة.'],
'Enter your order reference and contact email to view confirmed status and delivery updates. Sign in to your account to pay an issued invoice or confirm package receipt.':['Geben Sie Bestellreferenz und E-Mail-Adresse ein, um bestätigte Status- und Liefermeldungen anzuzeigen. Melden Sie sich an, um eine ausgestellte Rechnung zu bezahlen oder den Paketempfang zu bestätigen.','Inserisci il riferimento e l’email di contatto per visualizzare gli aggiornamenti confermati. Accedi per pagare una fattura emessa o confermare la ricezione.','Saisissez la référence et l’e-mail de contact pour afficher les mises à jour confirmées. Connectez-vous pour payer une facture émise ou confirmer la réception.','أدخل مرجع طلبك والبريد الإلكتروني للاطلاع على تحديثات الحالة والتسليم المؤكدة. سجل الدخول لدفع فاتورة صادرة أو تأكيد استلام الطرد.'],
'Explore EXODUS':['EXODUS entdecken','Esplora EXODUS','Explorer EXODUS','استكشف إكسودوس'],
'Three divisions.':['Drei Geschäftsbereiche.','Tre divisioni.','Trois divisions.','ثلاثة أقسام.'],
'One trading desk for medical, agricultural and sporting goods.':['Eine Handelsplattform für Medizin-, Agrar- und Sportartikel.','Un unico centro commerciale per prodotti medici, agricoli e sportivi.','Un seul partenaire commercial pour les produits médicaux, agricoles et sportifs.','منصة تجارية واحدة للسلع الطبية والزراعية والرياضية.'],
'Global trade network':['Globales Handelsnetz','Rete commerciale globale','Réseau commercial mondial','شبكة التجارة العالمية'],
'Build with us.':['Wachsen Sie mit uns.','Costruisci con noi.','Construisez avec nous.','ابنِ معنا.'],
'Verified partnerships.':['Geprüfte Partnerschaften.','Partnership verificate.','Partenariats vérifiés.','شراكات موثقة.'],
'Become a partner.':['Partner werden.','Diventa partner.','Devenir partenaire.','كن شريكًا.'],
'Product':['Produkt','Prodotto','Produit','المنتج'],'Quantity':['Menge','Quantità','Quantité','الكمية'],'Destination':['Zielort','Destinazione','Destination','الوجهة'],'Name':['Name','Nome','Nom','الاسم'],'Email':['E-Mail','Email','E-mail','البريد الإلكتروني'],'Phone':['Telefon','Telefono','Téléphone','الهاتف'],'Company':['Unternehmen','Azienda','Entreprise','الشركة'],'Country':['Land','Paese','Pays','الدولة'],'Submit':['Absenden','Invia','Envoyer','إرسال'],
'Description':['Beschreibung','Descrizione','Description','الوصف'],'Specifications':['Spezifikationen','Specifiche','Spécifications','المواصفات'],'Material':['Material','Materiale','Matériau','المادة'],'Care & maintenance':['Pflege und Wartung','Cura e manutenzione','Entretien et maintenance','العناية والصيانة'],'Related products':['Ähnliche Produkte','Prodotti correlati','Produits associés','منتجات ذات صلة'],'Product details':['Produktdetails','Dettagli del prodotto','Détails du produit','تفاصيل المنتج'],'Search products':['Produkte suchen','Cerca prodotti','Rechercher des produits','ابحث عن المنتجات'],'Add to enquiry':['Zur Anfrage hinzufügen','Aggiungi alla richiesta','Ajouter à la demande','أضف إلى الاستفسار'],'Source':['Quelle','Fonte','Source','المصدر'],'Your order':['Ihre Bestellung','Il tuo ordine','Votre commande','طلبك']
};
const select=document.getElementById('exodus-language'), status=document.getElementById('exodus-language-status');
if(!select||!status)return;
let language='en',generation=0,translator=null, timer=0,busy=false,again=false;
const originals=new WeakMap(),attrs=new WeakMap(),cache=new Map();
const privateScope='#adminPanel,#accountPanel,#trackResult,#trackingResult,#calcResult,#tradeExploreResult,.form-status,[data-private]';
const skipScope='input,textarea,[contenteditable],script,style,noscript,[translate="no"]';
const attrNames=['placeholder','aria-label','title','alt'];
function known(s,lang){if(lang==='en')return s;const direct=fixed[s.trim()]?.[lang==='de'?0:lang==='it'?1:lang==='fr'?2:3];if(direct)return direct;const v=Object.hasOwn(translations,s.trim())?translations[s.trim()]:null;return (lang==='de'||lang==='it'?v?.[lang==='de'?0:1]:window.ExodusLocaleExtra?.[s.trim()]?.[lang==='fr'?0:1])??window.ExodusAtlasLocale?.text(s.trim(),lang)??null;}
const isText=s=>/[A-Za-zÀ-ÿ]{2}/.test(s)&&!/^(https?:|mailto:|tel:|[\w.]+@[\w.]+|[A-Z0-9_-]{2,12}$)/i.test(s.trim())&& !/^(?:EXODUS(?: INTERNATIONAL)?|Google|GitHub|WhatsApp|Facebook|Instagram|LinkedIn|YouTube|TikTok|Pinterest)$/i.test(s.trim());
// Uppercase words are valid public headings; skip only codes with digits or punctuation.
function eligible(s){return /[A-Za-zÀ-ÿ]{2}/.test(s)&&!/^\s*(https?:|mailto:|tel:)/i.test(s)&&!/@/.test(s)&&!/^(?:EXODUS(?: INTERNATIONAL)?|Google|GitHub|WhatsApp|Facebook|Instagram|LinkedIn|YouTube|TikTok|Pinterest)$/i.test(s.trim())&&!/^[A-Z0-9_-]*\d[A-Z0-9_-]*$/.test(s.trim());}
function say(type){ const messages={
 loading:['Translating the page…','Seite wird übersetzt…','Traduzione della pagina…','Traduction de la page…','جارٍ ترجمة الصفحة…'],
 download:['Preparing offline translation…','Offline-Übersetzung wird vorbereitet…','Preparazione della traduzione offline…','Préparation de la traduction hors ligne…','جارٍ إعداد الترجمة دون اتصال…'],
 unavailable:['Full translation unavailable right now. Try again or use browser page translation.','Vollständige Übersetzung derzeit nicht verfügbar. Bitte erneut versuchen oder die Browserübersetzung verwenden.','Traduzione completa non disponibile. Riprova o usa la traduzione del browser.','Traduction complète indisponible. Réessayez ou utilisez la traduction du navigateur.','الترجمة الكاملة غير متاحة. أعد المحاولة أو استخدم ترجمة المتصفح.'],
 partial:['Some text could not be translated. Switch back to English or try again.','Einige Texte konnten nicht übersetzt werden. Wechseln Sie zu Englisch oder versuchen Sie es erneut.','Alcuni testi non sono stati tradotti. Torna all’inglese o riprova.','Certains textes n’ont pas été traduits. Revenez à l’anglais ou réessayez.','تعذرت ترجمة بعض النصوص. عد إلى الإنجليزية أو أعد المحاولة.'],
 ready:['','','','','']
 };status.textContent=messages[type][allowed.indexOf(language)];status.hidden=type==='ready';}
function restoreNode(n){let rec=originals.get(n);if(rec&&n.nodeValue===rec.applied){n.nodeValue=rec.source;rec.applied=rec.source}}
function records(){
 let list=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  let n=walker.currentNode,p=n.parentElement;if(!p||p.closest(skipScope)||p.closest('#exodus-language,#exodus-language-status'))continue;
  if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.value);
  let rec=originals.get(n);if(!rec||n.nodeValue!==rec.applied){rec={source:n.nodeValue,applied:n.nodeValue};originals.set(n,rec)}
  if(eligible(rec.source))list.push({rec,private:!!p.closest(privateScope),read:()=>n.nodeValue,write:x=>n.nodeValue=x,alive:()=>n.isConnected});
 }
 for(const e of document.querySelectorAll('[placeholder],[aria-label],[title],img[alt]')){
  if(e.closest('script,style,noscript,[translate="no"],[data-private],#exodus-language-status')|| e===select)continue;
  let map=attrs.get(e);if(!map){map={};attrs.set(e,map)}
  for(const a of attrNames){if(!e.hasAttribute(a))continue;let value=e.getAttribute(a);let rec=map[a];if(!rec||value!==rec.applied){rec={source:value,applied:value};map[a]=rec}if(eligible(rec.source))list.push({rec,private:!!e.closest(privateScope),read:()=>e.getAttribute(a),write:x=>e.setAttribute(a,x),alive:()=>e.isConnected});}
 }
 return list;
}
function apply(item,value,run){if(run!==generation||!item.alive()||item.read()!==item.rec.applied)return; if(item.read()!==value){item.rec.applied=value;item.write(value)}}
function getCache(lang,s){return cache.get(lang+'\0'+s)}
function setCache(lang,s,v){if(cache.size>4000)cache.clear();cache.set(lang+'\0'+s,v)}
const within=(promise,ms)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),ms))]);
async function createTranslator(lang,run){
 if(!('Translator' in window))return null;
 try{
  const opt={sourceLanguage:'en',targetLanguage:lang};
  const availability=await within(Translator.availability(opt),1800);
  if(availability==='unavailable')return null;
  if(availability!=='available')return null;
  const tr=await within(Translator.create({...opt,monitor(m){m.addEventListener('downloadprogress',()=>{if(run===generation)say('download')})}}),3000);
  if(run!==generation){tr.destroy?.();return null}return tr;
 }catch{return null}
}
async function translateList(texts,lang,run,onResult){
 let out=Object.create(null);let pending=[];
 for(const s of [...new Set(texts)]){const k=known(s,lang)??getCache(lang,s);if(k!=null)out[s]=k;else pending.push(s);}
 if(!pending.length)return out;
 if(translator){
  for(let i=0;i<pending.length;i+=6){
   if(run!==generation)break;
   await Promise.all(pending.slice(i,i+6).map(async s=>{try{const v=await within(translator.translate(s),4500);if(typeof v==='string'&&v.trim()){out[s]=v;setCache(lang,s,v);onResult?.(s,v)}}catch{}}));
  }
 }
 const missing=pending.filter(s=>!Object.hasOwn(out,s));
 for(let i=0;i<missing.length;i+=12){
  if(run!==generation)break;
  const batch=missing.slice(i,i+12);
  try{
   const response=await fetch('/api/public-translation',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(16000),body:JSON.stringify({language:lang,texts:batch})});
   if(!response.ok)break;
   const data=await response.json();
   for(let j=0;j<batch.length;j++){const v=data.translations?.[j];if(typeof v==='string'&&v.trim()){out[batch[j]]=v;setCache(lang,batch[j],v);onResult?.(batch[j],v)}}
  }catch{break}
 }
 return out;
}
async function translatePage(){
 if(busy){again=true;return}
 busy=true;again=false;const run=generation,lang=language;
 try{
  const items=records();
  if(lang==='en'){for(const i of items)apply(i,i.rec.source,run);say('ready');return}
  // Translate common controls immediately while the full translation model prepares.
  const remaining=[];
  for(const i of items){const k=known(i.rec.source,lang)??getCache(lang,i.rec.source.trim());if(k!=null)apply(i,i.rec.source.replace(i.rec.source.trim(),k),run);else if(!i.private)remaining.push(i)}
  if(!remaining.length){say('ready');return}
  if(!translator){say('loading');translator=await createTranslator(lang,run)}
  if(run!==generation)return;
  say('loading');
  const mapped=await translateList(remaining.map(x=>x.rec.source.trim()),lang,run,(key,v)=>{for(const item of remaining)if(item.rec.source.trim()===key)apply(item,item.rec.source.replace(key,v),run)});if(run!==generation)return;
  let missed=0;for(const i of remaining){let key=i.rec.source.trim(),v=mapped[key];if(v!=null)apply(i,i.rec.source.replace(key,v),run);else missed++}
  say(missed?(translator?'partial':'unavailable'):'ready');
 }finally{busy=false;if(again||run!==generation)schedule()}
}
function schedule(){clearTimeout(timer);timer=setTimeout(translatePage,120)}
function setLanguage(lang){
 if(!allowed.includes(lang))lang='en';generation++;language=lang;translator?.destroy?.();translator=null;
 document.documentElement.lang=lang;document.title=known('EXODUS International — Connecting markets',lang)||'EXODUS International — Connecting markets';document.documentElement.dir=lang==='ar'?'rtl':'ltr';select.value=lang;try{localStorage.setItem('exodus-language',lang)}catch{}
 // Restore original content before applying a different language, preserving inputs and links.
 for(const i of records())apply(i,i.rec.source,generation);
 window.dispatchEvent(new CustomEvent('exodus:language',{detail:{language:lang}}));schedule();
}
select.addEventListener('change',()=>setLanguage(select.value));
// Re-translate catalogue pagination, account form labels, knowledge pages, and other dynamically mounted content.
const observer=new MutationObserver(mutations=>{if(mutations.some(m=>{let el=m.target.nodeType===3?m.target.parentElement:m.target;return el&&!el.closest('#exodus-language-status,#exodus-language,[data-private]')&&(m.type==='childList'||(m.type==='characterData'&&originals.get(m.target)?.applied!==m.target.nodeValue))}))schedule()});
observer.observe(document.body,{subtree:true,characterData:true,childList:true});
let initial='en';try{initial=localStorage.getItem('exodus-language')||'en'}catch{}
window.ExodusLocale={get language(){return language},text:(s)=>known(s,language)||getCache(language,s)||s,refresh:schedule};
setLanguage(allowed.includes(initial)?initial:'en');
})();
