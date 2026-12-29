_sede = f", {SEDE}" if SEDE else ""
priv = ptitle("Privacy e cookie", "Informativa privacy e cookie") + f'''<section><div class="wrap legal">
<p>Questa informativa spiega come vengono trattati i dati personali di chi visita paolatorrieri.it e usa i suoi moduli e servizi, ai sensi del Regolamento UE 2016/679 (GDPR) e del D.Lgs. 196/2003. Ultimo aggiornamento: gennaio 2027.</p>
<h2>Titolare del trattamento</h2><p>Paola Torrieri{_sede}, P.IVA 04103580249. Email: <a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a>.</p>
<h2>Quali dati raccogliamo e perché</h2>
<ul>
<li><b>Modulo contatti e richieste di collaborazione:</b> nome, email, telefono se lo indichi e il tuo messaggio, per risponderti. Base giuridica: misure precontrattuali e tua richiesta (art. 6.1.b GDPR). Conservazione: il tempo necessario a gestire la richiesta e, se nasce un rapporto, per la sua durata.</li>
<li><b>Newsletter:</b> nome ed email, per inviarti una mail al mese con novità, corsi e spunti. Base giuridica: consenso (art. 6.1.a), revocabile in ogni momento con il link in fondo a ogni email o scrivendo al titolare. Conservazione: fino alla revoca.</li>
<li><b>Acquisto dei corsi:</b> nome, email e dati di pagamento, per gestire l'ordine, inviarti l'accesso al corso e adempiere agli obblighi fiscali. Il pagamento avviene sul sito di Stripe: il titolare non vede né conserva i dati della tua carta. Base giuridica: contratto (art. 6.1.b) e obblighi di legge (art. 6.1.c). Conservazione: 10 anni per i documenti fiscali.</li>
<li><b>Area clienti:</b> nome, email, password (conservata cifrata), contenuti acquistati, lezioni completate e scelta sulla newsletter, per darti accesso ai contenuti acquistati. Base giuridica: contratto (art. 6.1.b). Conservazione: finché mantieni l'accesso; puoi chiederne la cancellazione in ogni momento.</li>
<li><b>Contatto su WhatsApp o email:</b> i dati che scegli di condividere, per risponderti.</li>
</ul>
<p>Non trattiamo dati sanitari tramite il sito: per favore non inserirli nei moduli. Il counseling non è un'attività sanitaria.</p>
<h2>A chi vengono comunicati</h2>
<p>Solo a fornitori che trattano i dati per conto del titolare, nominati responsabili del trattamento: Netlify, Inc. (hosting del sito e ricezione dei moduli), Stripe Payments Europe Ltd. (pagamenti), Supabase, Inc. (area clienti e archivio dei corsi, server nell'Unione Europea), il servizio di invio della newsletter e il consulente fiscale. Alcuni fornitori hanno sede negli Stati Uniti: il trasferimento avviene con le garanzie previste dal GDPR (clausole contrattuali standard e, dove applicabile, EU-US Data Privacy Framework). I dati non vengono venduti né diffusi.</p>
<h2>Cookie</h2>
<p>Il sito usa solo cookie e strumenti tecnici necessari al funzionamento. Non usa cookie di profilazione, pubblicità o statistiche di terze parti, e i caratteri tipografici sono caricati dal sito stesso. Per questo non serve un banner per il consenso. I link a Instagram, Facebook, YouTube, WhatsApp, Stripe e doTERRA portano su siti esterni, con le loro informative.</p>
<h2>I tuoi diritti</h2>
<p>Puoi chiedere in ogni momento accesso, rettifica, cancellazione, limitazione, portabilità dei tuoi dati e opporti al trattamento, e revocare il consenso dato, scrivendo a <a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a>. Hai anche il diritto di presentare reclamo al Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">garanteprivacy.it</a>).</p>
</div></section>'''
page("privacy-cookie.html", "Privacy e cookie · Paola Torrieri", "Informativa privacy e cookie del sito di Paola Torrieri.", priv)

cond = ptitle("Condizioni di vendita", "Condizioni di vendita") + f'''<section><div class="wrap legal">
<p>Queste condizioni regolano l'acquisto dei corsi online e dei contenuti digitali venduti su paolatorrieri.it. Ultimo aggiornamento: gennaio 2027.</p>
<h2>1. Venditore</h2><p>Paola Torrieri{_sede}, P.IVA 04103580249, email <a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a>, telefono +39 347 4184718.</p>
<h2>2. Cosa si acquista</h2><p>Corsi online registrati sugli oli essenziali e contenuti digitali collegati (lezioni video e meditazioni guidate). Contenuto, formato e prezzo di ogni corso sono indicati nella sua scheda. Gli oli essenziali doTERRA non sono venduti da questo sito: si acquistano sul sito doTERRA, con le sue condizioni.</p>
<h2>3. Prezzi e pagamento</h2><p>I prezzi sono in euro e comprendono ogni onere. Il pagamento avviene online tramite Stripe (carta, Apple Pay, Google Pay e gli altri metodi disponibili). Il contratto si conclude quando il pagamento va a buon fine; la conferma arriva all'email indicata.</p>
<h2>4. Accesso al corso</h2><p>Dopo il pagamento crei il tuo accesso nell'area clienti del sito usando la stessa email dell'acquisto: il contenuto è disponibile subito. Se hai pagato con un'altra email, scrivi al venditore e l'accesso viene collegato, di norma entro 24 ore. L'accesso è personale: non è consentito condividere, scaricare, registrare o diffondere i contenuti.</p>
<h2>5. Diritto di recesso</h2><p>Per i contenuti digitali forniti su supporto non materiale, al momento dell'acquisto il cliente chiede espressamente di ricevere subito l'accesso e prende atto che, con l'inizio della fornitura, perde il diritto di recesso (art. 59, comma 1, lett. o, Codice del Consumo). Per eventuali corsi in presenza il recesso è possibile entro 14 giorni dall'acquisto, scrivendo al venditore; il rimborso avviene con lo stesso metodo di pagamento entro 14 giorni.</p>
<h2>6. Natura dei contenuti</h2><p>Corsi e meditazioni sono percorsi di crescita personale e di benessere. Non sono trattamenti sanitari e non sostituiscono il parere del medico o dello psicoterapeuta.</p>
<h2>7. Garanzia e assistenza</h2><p>Se un contenuto non funziona o non arriva, scrivi a <a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a>: il problema viene risolto o il prezzo rimborsato, come previsto dal Codice del Consumo.</p>
<h2>8. Legge e controversie</h2><p>Si applica la legge italiana. Per i consumatori è competente il foro del luogo di residenza del consumatore. È possibile usare anche la piattaforma europea di risoluzione delle controversie online.</p>
</div></section>'''
page("condizioni-vendita.html", "Condizioni di vendita · Paola Torrieri", "Condizioni di vendita dei corsi online di Paola Torrieri.", cond)
