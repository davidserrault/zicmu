"""Build-time English copy for the inherited French screen template."""
from pathlib import Path
import json
PAIRS='''
Le nom et les tags du fichier restent inchangés. Les métadonnées minimales sont exportées en JSON ; les pochettes sont exportées séparément en ZIP.|Filenames and tags stay unchanged. Essential metadata is exported as JSON; artwork is exported separately as ZIP.
L’identification en ligne est activée par défaut : à la lecture, une empreinte et la durée sont envoyées à AcoustID, puis la pochette est récupérée via Cover Art Archive. Le fichier audio et son nom restent sur cet appareil.|Online identification is on by default: playback sends a fingerprint and duration to AcoustID, then retrieves available artwork from Cover Art Archive. Audio and filenames stay on this device.
Activée par défaut. Quand un morceau sans identification commence, son empreinte et sa durée sont envoyées à AcoustID. La meilleure réponse est ajoutée ; la pochette est récupérée via Cover Art Archive. Les noms et fichiers audio restent sur l’appareil.|On by default. When an unidentified track starts, its fingerprint and duration are sent to AcoustID. The best result is saved and available artwork is retrieved from Cover Art Archive. Filenames and audio remain on the device.
Vous pouvez relancer une identification ou choisir une autre proposition depuis les détails du fichier. Aucun audio n’est envoyé. Les résultats sont conservés hors connexion.|Re-identify a track or choose another match from its details. No audio is sent. Results remain available offline.
AcoustID reçoit une empreinte et la durée complète. Les pochettes sont récupérées auprès de Cover Art Archive. Aucun fichier audio ni nom de fichier n’est envoyé.|AcoustID receives a fingerprint and full duration. Artwork comes from Cover Art Archive. Audio and filenames are never sent.
La meilleure réponse sera ajoutée automatiquement. À score égal, le couple titre–artiste le plus fréquent est retenu.|A returned album already identified in your collection is preferred. Otherwise the highest score wins, followed by title and artist frequency for tied scores.
Les morceaux identifiés sont regroupés par album et artiste ou groupe. Leur lecture suit le numéro de piste.|Identified tracks are grouped by album and artist or group, and played in track-number order.
Numéros de piste croissants ; les morceaux sans numéro sont placés à la fin. Seuls les morceaux identifiés de votre collection sont inclus.|Tracks follow album track numbers; unknown numbers come last. Only identified tracks from your collection are included.
Les identifications de ces fichiers seront remplacées. Les fichiers audio, favoris et playlists sont conservés.|These files will receive imported identifications. Audio, likes and playlists are preserved.
Les empreintes et propositions non acceptées seront effacées. Les métadonnées acceptées restent disponibles.|Fingerprints and unaccepted choices will be cleared. Accepted metadata remains available.
Les identifications locales seront retirées. Les fichiers audio, favoris et playlists sont conservés.|Local identifications will be removed. Audio, likes and playlists are preserved.
Les champs identifiés seront effacés de cet appareil. Les tags intégrés, fichiers, favoris et playlists sont conservés.|Identified fields will be removed from this device. Embedded tags, audio, likes and playlists are preserved.
Les métadonnées seront retirées de Zicmu. Le fichier audio reste inchangé.|Metadata will be removed from Zicmu. The audio file stays unchanged.
Le titre identifié sera affiché à la place du nom du fichier. Le fichier original est conservé.|The identified title replaces the filename on screen. The original file is preserved.
Le morceau sera identifié à sa lecture si l’identification en ligne est activée.|This track will be identified when playback starts if online identification is enabled.
Les playlists restent sur cet appareil. Elles ne copient ni ne déplacent les fichiers.|Playlists stay on this device. They do not copy or move audio files.
Pour une sauvegarde complète, exportez le JSON et le ZIP. Les images restent séparées du texte.|Export both JSON and ZIP for a complete backup. Images remain separate from text.
Choisissez des dossiers sur cet appareil ou un stockage local amovible. Leurs sous-dossiers sont inclus.|Select folders on this device or local removable storage. Subfolders are included.
Écoutez, recherchez et créez vos playlists hors connexion.|Listen, search and create playlists offline.
Choisissez un dossier local de cet appareil ou d’un stockage amovible.|Choose a folder on this device or local removable storage.
Choisissez un dossier de cet appareil ou d’un stockage amovible local.|Choose a folder on this device or local removable storage.
Choisissez un sous-dossier de musique, pas la racine du stockage.|Choose a music subfolder rather than the storage root.
Choisissez un sous-dossier de musique.|Choose a music subfolder.
Ce dossier ne correspond pas à la source à reconnecter.|This folder does not match the source to reconnect.
Aucun nom de fichier ne correspond de façon unique à la collection. Aucune donnée modifiée.|No filename matches the collection uniquely. No data changed.
Un filtre de dossier a été retiré : cette source n’est plus sélectionnée.|A folder filter was removed because its source is no longer selected.
Identification automatique activée pour les prochaines lectures.|Automatic identification is enabled for upcoming playback.
Identification en ligne désactivée.|Online identification is off.
Identification activée. Aucune recherche n’est démarrée.|Identification is enabled. No lookup has started.
Identification désactivée.|Identification is off.
Identification impossible hors connexion. Vous pouvez réessayer.|Identification is unavailable offline. Try again later.
Aucune correspondance trouvée. Vous pouvez réessayer.|No match found. You can try again.
Identification indisponible. Vous pouvez réessayer.|Identification is unavailable. Try again.
Les sources et avis de licence accompagnent la livraison de l’application.|Source code and licence notices are included in the delivery.
Fondations, polices Ubuntu et icônes du prototype fourni.|Foundation, Ubuntu fonts and icons from the supplied prototype.
Empreinte audio générée sur cet appareil. FFT : KissFFT.|Audio fingerprints are generated on this device. FFT: KissFFT.
AcoustID · Métadonnées associées à MusicBrainz.|AcoustID · Metadata associated with MusicBrainz.
Les changements non enregistrés seront abandonnés.|Unsaved changes will be discarded.
Déplacez les morceaux avec les flèches pour modifier leur ordre.|Use the arrows to change track order.
Rassemblez des fichiers de votre collection, sans les déplacer.|Organize files from your collection without moving them.
Créez une playlist à partir de vos fichiers locaux.|Create a playlist from your local files.
Les titres, artistes, albums, genres, noms de fichier et dossiers sont recherchés localement.|Titles, artists, albums, genres, filenames and folders are searched locally.
Les critères se combinent.|Criteria are combined.
Aucun dossier coché : toutes les sources.|No folder selected: search all sources.
Identification : génération de l’empreinte…|Identification: generating fingerprint…
Identification : recherche de métadonnées…|Identification: looking up metadata…
Identification importée|Imported identification
Métadonnées enregistrées localement. Le fichier est inchangé.|Metadata saved locally. The file stays unchanged.
Métadonnées identifiées effacées.|Identified metadata cleared.
Dernière modification des métadonnées annulée.|Last metadata change undone.
Fichier absent lors de la dernière actualisation|File missing at the last refresh
Dossier retiré de la collection|Folder removed from the collection
Rétablissez l’accès au dossier pour lire ce fichier.|Restore folder access to play this file.
Aucun morceau disponible. La lecture actuelle est conservée.|No available track. Current playback is preserved.
Aucun fichier disponible. La lecture actuelle est conservée.|No available file. Current playback is preserved.
Fichier inaccessible. La lecture actuelle est conservée.|File inaccessible. Current playback is preserved.
Aucun fichier disponible à identifier.|No available files to identify.
Aucun résultat disponible à vérifier.|No results available to review.
Vos informations existantes sont conservées.|Your existing information is preserved.
Fichier modifié, à identifier de nouveau.|File changed. Identify it again.
Vous êtes au dernier morceau de cette séquence.|This is the last track in the queue.
Ce dossier ne contient aucune musique indexée.|This folder contains no indexed audio.
Choisissez des fichiers déjà présents dans la collection.|Choose files already in the collection.
Ajoutez un dossier local pour commencer.|Add a local folder to get started.
Ajoutez vos premiers fichiers|Add your first tracks
Ajoutez un dossier ou terminez son indexation.|Add a folder or finish scanning it.
Touchez le cœur d’un fichier pour le retrouver ici.|Like a track to find it here.
Retrouvez vos morceaux dans la collection.|Find your tracks in Zicmu.
Modifiez la recherche ou effacez les filtres.|Change the search or clear the filters.
Identifiez un morceau ou importez vos métadonnées pour retrouver ses albums ici.|Identify tracks or import metadata to find albums here.
Ses métadonnées ont été modifiées.|Its metadata has changed.
Donnez un nom à cette playlist.|Enter a playlist name.
Une playlist porte déjà ce nom.|A playlist already has this name.
Playlist enregistrée sur cet appareil.|Playlist saved on this device.
Playlist supprimée. Les fichiers sont conservés.|Playlist deleted. Audio files are preserved.
Fichier ajouté aux favoris sur cet appareil.|Track liked on this device.
Fichier retiré des favoris.|Track unliked.
Fichier ajouté à la playlist.|Track added to playlist.
Fichier ajouté à la file.|Track added to queue.
Ce fichier sera lu ensuite.|This track will play next.
Actualisation des dossiers locaux sélectionnés.|Refreshing selected local folders.
Les fichiers ne sont pas modifiés.|Files stay unchanged.
Texte de la licence Chromaprint|Chromaprint licence text
Composants et licences|Components and licences
Rechercher dans la collection|Search tracks
Rechercher dans ce dossier|Search this folder
Rechercher dans cet album|Search this album
Rechercher dans cette playlist|Search this playlist
Recherche et filtres|Search and filters
Recherche avancée|Advanced search
Recherche générale|General search
Recherche dans la collection|Search the collection
Recherche locale|Local search
Rechercher partout|Search all tracks
Rechercher un fichier|Search files
Rechercher un morceau|Search tracks
Identifier ou corriger votre musique|Identify or correct tracks
Identifier des fichiers|Identify tracks
Identification et correction|Identification and correction
Corriger l’identification|Correct identification
Corriger les correspondances|Review matches
Choisir une autre correspondance|Choose another match
Vérifier les correspondances|Review matches
Relancer l’identification|Re-identify
Identifier à nouveau|Identify again
Identifier maintenant|Identify now
Identifier ce fichier|Identify this track
Identifier la sélection|Identify selected tracks
Lancer l’identification|Start identification
Activer et identifier|Enable and identify
Revenir à ma musique|Back to Zicmu
Détails du morceau|Track details
Détails du fichier|File details
Informations locales|Local information
Fichier local inchangé|Original file unchanged
Fichier modifié|File changed
Annuler la dernière modification|Undo last change
Effacer cette identification|Clear this identification
Effacer les identifications|Clear identifications
Effacer les métadonnées identifiées|Clear identified metadata
Effacer les métadonnées|Clear metadata
Effacer le cache des recherches|Clear lookup cache
Conserver les identifications enregistrées|Keep accepted identifications
Conserver les fichiers, favoris et playlists|Keep audio, likes and playlists
Conserver les valeurs actuelles|Keep current values
Conserver l’album proposé|Keep current album
Appliquer les métadonnées|Apply metadata
Champs à enregistrer|Fields to save
CORRESPONDANCES PROPOSÉES|RECORDING MATCHES
Album associé|Album
Numéro dans l’album|Album track number
Identification en ligne|Online identification
Identifications manuelles|Manual identifications
Exporter les identifications en JSON|Export identifications as JSON
Importer un fichier JSON|Import JSON
Exporter les pochettes en ZIP|Export artwork as ZIP
Importer les pochettes en ZIP|Import artwork ZIP
Titres, artistes, albums et champs essentiels, sans images|Essential metadata without embedded images
Restaurer les métadonnées et les références de pochettes|Restore metadata and artwork references
Images séparées, une seule copie par pochette|Separate images, one copy per cover
Avant ou après le JSON, sans remplacer les textes|Before or after JSON; text stays unchanged
Lancer depuis les fichiers ou une sélection|Start from track actions or a selection
Créées sur cet appareil|Created on this device
Mes playlists|My playlists
Nouvelle playlist|New playlist
Créer une playlist|Create playlist
Créer la playlist|Create playlist
Modifier la playlist|Edit playlist
Gérer cette playlist|Manage this playlist
Ajouter à une playlist|Add to playlist
Ajouter la sélection|Add selection
Ajouter des fichiers|Add tracks
Modifier les fichiers|Edit tracks
Déjà dans cette playlist|Already in this playlist
déjà présent|already included
Cette playlist est vide|This playlist is empty
Votre première playlist|Your first playlist
Retirer de la playlist|Remove from playlist
Supprimer la playlist|Delete playlist
Supprimer cette playlist|Delete this playlist
Renommer la playlist|Rename playlist
Dupliquer la playlist|Duplicate playlist
Quitter les modifications ?|Discard changes?
Abandonner les changements|Discard changes
Vos favoris sur cet appareil|Liked tracks on this device
Vos favoris vous attendent|Your liked tracks await
Votre collection attend sa musique|Your collection is empty
Votre musique, sur cet appareil|Your local tracks
Votre musique.|Your music.
Vos dossiers.|Your folders.
Tous les dossiers sélectionnés|All selected folders
Dossiers sélectionnés|Selected folders
Actualiser la collection|Refresh collection
Relire les dossiers sélectionnés|Scan selected folders
Gérer les dossiers|Manage folders
Retirer le dossier de la collection|Remove folder from collection
Retirer ce dossier ?|Remove this folder?
Retirer le dossier|Remove folder
Le dossier sera retiré de la collection|The folder will be removed from the collection
Accorder de nouveau l’accès|Grant access again
Accorder l’accès|Grant access
Ouvrir le dossier|Open folder
Ajouter un dossier|Add folder
Aucun dossier sélectionné|No folders selected
Dossier non sélectionné|Folder not selected
Dossier racine|Root folder
Dossier introuvable|Folder not found
Source retirée|Removed source
Accès au dossier requis|Folder access required
Accès requis|Access required
Stockage local indisponible|Local storage unavailable
Stockage indisponible|Storage unavailable
Indexation échouée|Scan failed
Indexation en cours|Scanning
Annuler l’indexation|Cancel scan
Non indexé|Not scanned
Aucune musique trouvée|No audio found
Fichiers de ce dossier|Tracks in this folder
Sous-dossiers inclus|Including subfolders
SOUS-DOSSIERS|SUBFOLDERS
Fichiers ignorés|Skipped files
Dernière indexation|Last scan
Dernière modification|Last modified
Nom du fichier|Filename
Non fourni|Unavailable
Titre non fourni|Title unavailable
Artiste non fourni|Artist unavailable
Album sans titre|Untitled album
Configuration du service refusée|Service configuration rejected
Configuration refusée|Configuration rejected
Correction conservée|Correction preserved
Aucune correspondance à vérifier|No matches to review
Aucune correspondance|No match
Aucun morceau ne correspond|No matching tracks
Aucun morceau en lecture|Nothing playing
Aucun morceau dans la file|Queue is empty
Aucun fichier audio|No audio files
Aucun album identifié|No identified albums
Cet album n’est plus disponible|This album is no longer available
Albums identifiés sur cet appareil|Identified albums on this device
Voir les albums|View albums
Morceau introuvable|Track not found
Artiste inconnu|Unknown artist
Morceau inconnu|Unknown track
Durée inconnue|Unknown duration
Fichier illisible|Unreadable file
Fichier indisponible|File unavailable
Voir la disponibilité de|Check availability of
Ouvrir le lecteur pour|Open player for
Ouvrir la collection|Open Zicmu
Parcourir la collection|Browse Zicmu
Périmètre|Scope
La séquence de lecture actuelle|Current playback queue
À venir|Up next
À l’écoute|Now playing
Lecture locale simulée|Local playback
Lecture locale|Local playback
Morceau précédent|Previous track
Morceau suivant|Next track
Mettre en pause|Pause
Reprendre la lecture|Resume playback
Reprendre|Resume
Lire ensuite|Play next
Lire l’album|Play album
Lire les résultats|Play results
Tout lire|Play all
Tout sélectionner|Select all
Tous les fichiers|All tracks
Ajouter aux favoris|Like track
Retirer des favoris|Unlike track
Dans les favoris|Liked
Favoris récents|Recently liked
Favoris|Liked
Répéter : non|Repeat: off
Répéter : tout|Repeat: all
Répéter : 1|Repeat: one
Aléatoire|Shuffle
File d’attente|Queue
Ajouter à la file|Add to queue
Titre ou nom A–Z|Title or filename A–Z
Titre ou nom Z–A|Title or filename Z–A
Durée croissante|Shortest first
Durée décroissante|Longest first
Ajout récent aux favoris|Recently liked
Ajout récent|Recently added
Ordre manuel|Manual order
Recherche et filtres actifs|Active search and filters
Désactivée|Off
Activée · automatique à la lecture|On · automatic at playback
À identifier de nouveau|Identify again
Activée|On
Enregistrement impossible|Save failed
En attente|Queued
En cours|Running
En pause|Paused
Terminé|Complete
À corriger|Review needed
Identifié|Identified
Échec|Failed
Prêt|Ready
Empreinte locale|Local fingerprint
Recherche…|Searching…
Actualisation…|Refreshing…
Informations du fichier|File information
Numéros de piste|Track numbers
Options du morceau en cours|Current track options
Options du fichier|Track options
Options pour|Options for
Fermer la fenêtre|Close dialog
Régler l’identification|Identification settings
Ouvrir les réglages|Open settings
Réglages|Settings
Réinitialiser|Reset
Précédents|Previous
Suivants|Next
Disponibilité|Availability
Inconnue|Unknown
Inconnu|Unknown
Artiste|Artist
Groupe|Group
Titre|Title
Durée|Duration
Taille|Size
Dossiers|Folders
Dossier|Folder
Sélectionner|Select
Annuler|Cancel
Appliquer|Apply
Effacer|Clear
Actualiser|Refresh
Parcourir|Browse
Indexer|Scan
Enregistrer|Save
Renommer|Rename
Dupliquer|Duplicate
Supprimer|Delete
Modifier|Edit
Corriger|Correct
Fermer|Close
Retour|Back
Lire|Play
Nom|Name
jamais|never
À PROPOS|ABOUT
COLLECTION LOCALE|LOCAL COLLECTION
Musique locale|Local music
musique locale|local music
Pochette de|Artwork for
Texte|Text
fichiers traités|tracks processed
fichiers parcourus|files checked
morceaux trouvés. Total inconnu.|tracks found. Total unknown.
fichiers associés.|files matched.
entrées absentes ou ambiguës seront ignorées.|missing or ambiguous entries will be skipped.
premiers affichés, précisez votre recherche pour les suivants|shown; refine your search for more
sur cet appareil|on this device
durée incomplète|incomplete duration
à venir|upcoming
traités|processed
disponibles|available
fichiers|files
fichier|file
morceaux|tracks
morceau|track
sources locales|local sources
''' 
PAIRS+='''\nMétadonnées enregistrées|Saved metadata\nLes 100 meilleures propositions sont affichées.|The 100 best choices are shown.\nTrier les fichiers|Sort tracks\nTrier|Sort\nFiltrer les fichiers|Filter tracks\nFiltres|Filters\nConnexion indisponible|Connection unavailable\nRecherche|Search\nExporter|Export\nImporter|Import\nMasquer|Hide\nAfficher|Show\nMonter|Move up\nDescendre|Move down\nEn cours de lecture|Now playing\nRetirer|Remove\nuniquement|only\nRECHERCHE|SEARCH\nÉditeur|Editor\nDétails|Details\nVérifier|Review\nNommer|Name\n'''.replace('\\n','\n')
TRANSLATIONS=dict(line.split('|',1) for line in PAIRS.strip().splitlines() if '|' in line)
POST_TRANSLATIONS={' (copie)': ' (copy)', ' actifs': ' active', ' de la playlist': ' from playlist', 'Actions de la playlist ': 'Playlist actions ', 'Actions du dossier ': 'Folder actions ', 'Ajouter des tracks': 'Add tracks', 'Ajouter': 'Add', 'Artist ou groupe': 'Artist or group', 'Cancel le reste': 'Cancel remaining', 'Choisissez un track de votre collection pour commencer.': 'Choose a track from your collection to start.', 'Choisissez une source locale.': 'Choose a local source.', 'Clear la recherche': 'Clear search', 'Clear le cache': 'Clear cache', 'Clear les filtres': 'Clear filters', 'Disponible on this device': 'Available on this device', 'Folder puis titre': 'Folder then title', 'Indexation du dossier en cours': 'Folder scan in progress', 'La file est vide': 'The queue is empty', 'La recherche est en cours.': 'Search is running.', 'Lancez un track ou ajoutez-le depuis ses options.': 'Play a track or add it from track actions.', 'Lecture du dossier impossible': 'Cannot read folder', 'Manual order de la playlist': 'Playlist manual order', 'Move down ce track': 'Move this track down', 'Move up ce track': 'Move this track up', 'Remove ce track': 'Remove this track', 'Sort les tracks': 'Sort tracks', 'Toute la collection': 'Entire collection', 'Voir les dossiers': 'View folders', 'Vos local sources': 'Your local sources', 'Votre local music': 'Your local music', 'Searchr dans toute la collection': 'Search all tracks', 'Les 100 meilleures propositions sont affichées.': 'The 100 best choices are shown.'}
POST_TRANSLATIONS.update({
    "Close le message": "Dismiss message",
    "Seuls ces dossiers et leurs sous-dossiers sont lus.": "Only these folders and their subfolders are read.",
    "Title, artiste, album ou nom de file…": "Title, artist, album or filename…",
    "Search en cours…": "Searching…",
    "La playlist ne contient aucun track. Vous pouvez aussi l’enregistrer vide.": "This playlist has no tracks. You can also save it empty.",
    "Position dans le track": "Position in track",
    "Position de lecture": "Playback position",
    "Changer le mode de répétition": "Change repeat mode",
    "EN COURS": "NOW PLAYING",
    "Edit la file ne change pas vos playlists ni vos files.": "Editing the queue does not change your playlists or audio files.",
    "Aucun compte": "No account",
    " sera retiré de la collection. Les files originaux restent sur le stockage. Les références des playlists et favoris seront conservées.": " will be removed from the collection. Original files stay in storage. Playlist and liked-track references are preserved.",
    "Searchr des files à ajouter": "Search tracks to add",
    " sera supprimée de cet appareil. Les files audio et leurs favoris restent inchangés.": " will be deleted from this device. Audio files and likes stay unchanged.",
    "Les métadonnées identifiées pour ": "Identified metadata for ",
    " seront retirées. Le file original est conservé.": " will be removed. The original file is preserved.",
    "Pages de tracks": "Track pages",
    "Disponibles only": "Available only",
    "Folders sources": "Source folders",
    "résultats": "results",
    "résultat": "result",
    " sélectionné": " selected",
})
TRANSLATIONS.update({"Navigation principale":"Main navigation","Lecteur de musique locale Android":"Android local music player"})
def english(text):
    for source,target in sorted(TRANSLATIONS.items(),key=lambda item:-len(item[0])):text=text.replace(source,target)
    for source,target in sorted(POST_TRANSLATIONS.items(),key=lambda item:-len(item[0])):text=text.replace(source,target)
    return text.replace("'fr-FR'","'en-US'").replace("'fr'","'en'").replace("?'x':''","?'s':''").replace('} sur ${','} of ${')
if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    print(json.dumps(TRANSLATIONS,ensure_ascii=False,indent=2))
