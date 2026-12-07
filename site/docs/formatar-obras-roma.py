from pathlib import Path
p=Path('site/lib/topics/history-content/imperadores-romanos.ts')
s=p.read_text(encoding='utf-8-sig')
replacements={
'- **Marco Túlio Cícero, *De re publica* e *De officiis* (século I a.C.):**':'OBRA: Da República e Dos Deveres — Marco Túlio Cícero\nResumo:',
'- **Sêneca, *Epistulae morales ad Lucilium* e *De clementia* (século I d.C.):**':'OBRA: Cartas a Lucílio e Da Clemência — Sêneca\nResumo:',
'- **Epicteto, *Discursos* e *Enchirídion* (registrados por Arriano):**':'OBRA: Discursos e Manual — Epicteto, registrados por Arriano\nResumo:',
'- **Marco Aurélio, *Meditações* (século II):**':'OBRA: Meditações — Marco Aurélio\nResumo:',
'- **Tácito, *Anais* e *Histórias* (séculos I–II):**':'OBRA: Anais e Histórias — Tácito\nResumo:',
'- **Procópio de Cesareia, *Guerras* e *História Secreta* (século VI):**':'OBRA: Guerras e História Secreta — Procópio de Cesareia\nResumo:'}
for old,new in replacements.items():
    if old not in s: raise ValueError(f'Não encontrado: {old}')
    s=s.replace(old,new)
import re
s=re.sub(r'(?m)^(OBRA: [^\n]+\nResumo: [^\n]+)\n(?=OBRA:)',r'\1\n\n',s)
s=s.replace('suas *Meditações*','suas Meditações')
p.write_text(s,encoding='utf-8')
