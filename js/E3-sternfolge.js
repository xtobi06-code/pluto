// Erzeugt von tools/sternfolge.py: in welcher Reihenfolge man an den Sternen vorbeikommt, wenn das nicht von links nach rechts ist.
// STERN_FOLGE: i-te Stelle der Anzeige → Speicherplatz des Sterns. STERN_PLATZ: k-ter Stern von links → Speicherplatz (nur umgezogene Sterne).
var STERN_FOLGE={"1-6":"021","1-F":"201","3-F":"201","5-6":"120","10-3":"201","12-3":"201","13-3":"102","14-3":"120","15-3":"120","16-3":"021","18-3":"102","20-3":"210","21-3":"120","22-3":"021","23-3":"201","24-3":"201","26-3":"102","28-3":"021","30-3":"102"};
var STERN_PLATZ={"19-3":"102"};
function stStelle(id,i){ const f=STERN_FOLGE&&STERN_FOLGE[id]; return f&&f[i]!=null?+f[i]:i; }
