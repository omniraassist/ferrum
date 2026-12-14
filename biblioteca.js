/* GymClub · biblioteca de ejercicios: cómo se hace, en corto, para quien empieza. */
/* [nombre, grupo, otros músculos, material, pasos, error típico, otros nombres] */
const BIBLIO = [
  ['Press banca', 'pecho', ['triceps', 'hombros'], 'Barra y banco', ['Túmbate con los ojos debajo de la barra y los pies firmes en el suelo.', 'Junta las escápulas y agarra un poco más abierto que los hombros.', 'Baja la barra controlada hasta rozar el pecho, a la altura del esternón.', 'Empuja hacia arriba sin despegar la espalda alta ni el culo del banco.'], 'Abrir los codos a 90°: ciérralos un poco, unos 45–60° respecto al cuerpo.', ['banca', 'press de banca', 'bench']],
  ['Press inclinado con mancuernas', 'pecho', ['hombros', 'triceps'], 'Mancuernas y banco a 30°', ['Banco inclinado a unos 30°, mancuernas a la altura del pecho.', 'Empuja hacia arriba juntándolas un poco arriba.', 'Baja despacio hasta notar estiramiento en el pecho.'], 'Inclinar demasiado el banco: a partir de 45° trabaja sobre todo el hombro.', ['inclinado mancuernas', 'press inclinado']],
  ['Press inclinado con barra', 'pecho', ['hombros', 'triceps'], 'Barra y banco inclinado', ['Banco a unos 30°, agarre algo más ancho que los hombros.', 'Baja la barra a la parte alta del pecho.', 'Empuja en línea recta hacia arriba.'], 'Rebotar la barra en el pecho para subir más peso.', []],
  ['Aperturas en polea', 'pecho', ['hombros'], 'Polea', ['Poleas a la altura de los hombros, un pie adelantado.', 'Codos un poco flexionados y fijos durante todo el movimiento.', 'Junta las manos delante del pecho como si abrazaras un árbol.'], 'Doblar y estirar los codos: entonces se convierte en un press.', ['cruces en polea', 'cable crossover']],
  ['Fondos', 'pecho', ['triceps', 'hombros'], 'Paralelas', ['Sujétate en las paralelas con los brazos estirados.', 'Inclina un poco el cuerpo hacia delante para trabajar más el pecho.', 'Baja hasta que los hombros queden a la altura de los codos y sube.'], 'Bajar demasiado: si notas el hombro, quédate más arriba.', ['fondos en paralelas', 'dips']],
  ['Pec deck', 'pecho', [], 'Máquina', ['Ajusta el asiento para que las manos queden a la altura del pecho.', 'Cierra los brazos delante sin bloquear los codos.', 'Abre despacio hasta notar el estiramiento.'], 'Abrir de más y tirar del hombro.', ['contractora', 'peck deck']],
  ['Flexiones', 'pecho', ['triceps', 'hombros', 'abdominales'], 'Sin material', ['Manos algo más abiertas que los hombros, cuerpo recto como una tabla.', 'Baja hasta casi tocar el suelo con el pecho.', 'Empuja manteniendo el abdomen apretado.'], 'Hundir la cadera: aprieta abdomen y glúteos.', ['push up']],
  ['Jalón al pecho', 'espalda', ['biceps'], 'Polea alta', ['Siéntate con los muslos bien sujetos bajo los rodillos.', 'Agarra la barra algo más ancho que los hombros.', 'Tira llevando los codos hacia abajo y atrás, hasta la parte alta del pecho.', 'Sube controlando, sin soltar de golpe.'], 'Echarse muy atrás y tirar con el cuerpo en lugar de con la espalda.', ['jalon', 'lat pulldown', 'jalón al pecho neutro']],
  ['Dominadas', 'espalda', ['biceps', 'antebrazo'], 'Barra fija', ['Cuélgate con los brazos estirados y las manos algo más abiertas que los hombros.', 'Saca pecho y tira llevando los codos hacia las costillas.', 'Sube hasta que la barbilla pase la barra y baja del todo.'], 'Hacer medias repeticiones: baja siempre hasta estirar los brazos.', ['dominada', 'pull up', 'chin up']],
  ['Remo con barra', 'espalda', ['biceps', 'femoral'], 'Barra', ['Rodillas un poco flexionadas, inclina el tronco hacia delante con la espalda recta.', 'Lleva la barra hacia el ombligo con los codos pegados.', 'Baja controlado sin redondear la espalda.'], 'Encorvar la espalda baja: si pasa, baja el peso.', ['remo barra']],
  ['Remo con mancuerna', 'espalda', ['biceps'], 'Mancuerna y banco', ['Apoya una rodilla y una mano en el banco, espalda recta.', 'Tira de la mancuerna hacia la cadera, no hacia el hombro.', 'Baja hasta estirar el brazo.'], 'Girar el tronco para subir más peso.', ['remo mancuerna', 'remo a una mano']],
  ['Remo en polea baja', 'espalda', ['biceps'], 'Polea baja', ['Siéntate con las rodillas un poco flexionadas y la espalda recta.', 'Tira del agarre hacia el abdomen juntando las escápulas.', 'Estira los brazos sin encorvarte.'], 'Balancear el tronco adelante y atrás.', ['remo sentado', 'remo gironda']],
  ['Remo en T', 'espalda', ['biceps'], 'Barra en T o máquina', ['Pecho apoyado o espalda recta inclinada hacia delante.', 'Tira hacia el abdomen con los codos cerca del cuerpo.', 'Baja controlado.'], 'Tirar con los brazos y no con la espalda.', []],
  ['Pullover en polea', 'espalda', [], 'Polea alta', ['De pie frente a la polea, brazos casi estirados.', 'Baja la barra o la cuerda en arco hasta los muslos.', 'Sube despacio hasta la altura de la cabeza.'], 'Doblar los codos y convertirlo en un tríceps.', ['pullover']],
  ['Peso muerto', 'espalda', ['gluteo', 'femoral', 'cuadriceps', 'antebrazo'], 'Barra', ['Pies a la anchura de la cadera, barra sobre la mitad del pie.', 'Agarra la barra, pecho fuera y espalda recta.', 'Empuja el suelo con las piernas y sube la barra pegada al cuerpo.', 'Arriba, cadera estirada sin echarte hacia atrás.'], 'Redondear la espalda baja: es lo que más lesiona. Baja el peso si pasa.', ['peso muerto convencional', 'deadlift']],
  ['Press militar', 'hombros', ['triceps'], 'Barra', ['De pie, barra a la altura de la clavícula, abdomen y glúteos apretados.', 'Empuja hacia arriba pasando la barra cerca de la cara.', 'Termina con la barra sobre la cabeza y los brazos estirados.'], 'Arquear la espalda baja para empujar: aprieta glúteos.', ['press de hombros', 'overhead press']],
  ['Press de hombros con mancuernas', 'hombros', ['triceps'], 'Mancuernas', ['Sentado con respaldo, mancuernas a la altura de las orejas.', 'Empuja hacia arriba sin chocarlas.', 'Baja hasta que los codos queden algo por debajo de los hombros.'], 'Bajar muy poco: aprovecha todo el recorrido.', ['press hombro mancuernas']],
  ['Press Arnold', 'hombros', ['triceps'], 'Mancuernas', ['Empieza con las mancuernas delante de la cara y las palmas hacia ti.', 'Gira las muñecas mientras empujas hacia arriba.', 'Deshaz el giro al bajar.'], 'Hacerlo deprisa: el giro tiene que ser controlado.', []],
  ['Elevaciones laterales', 'hombros', [], 'Mancuernas', ['De pie, mancuernas a los lados y codos un poco doblados.', 'Sube los brazos hacia los lados hasta la altura de los hombros.', 'Baja despacio, sin dejarlas caer.'], 'Subir con impulso del cuerpo: usa menos peso.', ['laterales', 'elevaciones laterales con mancuernas']],
  ['Elevaciones frontales', 'hombros', [], 'Mancuernas o disco', ['Brazos delante de los muslos.', 'Sube hacia delante hasta la altura de los ojos.', 'Baja controlado.'], 'Balancear el cuerpo para subir.', ['frontales']],
  ['Pájaros', 'hombros', ['espalda'], 'Mancuernas', ['Inclina el tronco hacia delante con la espalda recta.', 'Abre los brazos hacia los lados con los codos un poco doblados.', 'Junta las escápulas arriba y baja despacio.'], 'Tirar con los brazos rectos y pesados: aquí manda poco peso y buena técnica.', ['pajaros', 'deltoides posterior', 'reverse fly']],
  ['Face pull', 'hombros', ['espalda'], 'Polea con cuerda', ['Polea a la altura de la cara, agarra la cuerda.', 'Tira hacia la cara abriendo los codos hacia fuera.', 'Separa las manos al final, a los lados de las orejas.'], 'Usar demasiado peso y tirar con la espalda baja.', ['facepull']],
  ['Curl con barra', 'biceps', ['antebrazo'], 'Barra', ['De pie, agarre a la anchura de los hombros, codos pegados al cuerpo.', 'Sube la barra doblando los codos.', 'Baja hasta estirar del todo.'], 'Balancear el cuerpo: si lo necesitas, baja el peso.', ['curl barra', 'curl de bíceps']],
  ['Curl martillo', 'biceps', ['antebrazo'], 'Mancuernas', ['Mancuernas con las palmas mirándose entre sí.', 'Sube sin girar las muñecas, codos quietos.', 'Baja controlado.'], 'Mover los codos hacia delante.', ['martillo']],
  ['Curl inclinado', 'biceps', [], 'Mancuernas y banco', ['Banco a 45°, brazos colgando por detrás del cuerpo.', 'Sube las mancuernas sin adelantar los codos.', 'Baja hasta estirar.'], 'Levantar los hombros del banco.', []],
  ['Curl en polea', 'biceps', [], 'Polea baja', ['De pie frente a la polea, codos pegados.', 'Sube doblando los codos.', 'Baja hasta estirar sin soltar la tensión.'], 'Separar los codos del cuerpo.', []],
  ['Curl predicador', 'biceps', [], 'Banco Scott', ['Apoya la parte de atrás de los brazos en el banco.', 'Sube la barra o la mancuerna.', 'Baja despacio sin bloquear el codo de golpe abajo.'], 'Dejar caer el peso al bajar: es donde más se lesiona el bíceps.', ['scott', 'curl scott']],
  ['Extensión de tríceps en polea', 'triceps', [], 'Polea alta', ['De pie frente a la polea, codos pegados a los costados.', 'Empuja hacia abajo hasta estirar los brazos.', 'Sube hasta que los antebrazos queden paralelos al suelo.'], 'Mover los codos: tienen que quedarse quietos.', ['tríceps en polea', 'jalón de tríceps', 'pushdown']],
  ['Press francés', 'triceps', [], 'Barra Z y banco', ['Túmbate con la barra sobre la frente y los brazos verticales.', 'Dobla solo los codos bajando la barra hacia la frente.', 'Estira los brazos sin mover los hombros.'], 'Abrir los codos hacia fuera.', ['rompecráneos', 'skull crusher']],
  ['Extensión por encima de la cabeza', 'triceps', [], 'Mancuerna o polea', ['Sujeta el peso detrás de la cabeza con los codos apuntando arriba.', 'Estira los brazos hacia el techo.', 'Baja despacio notando el estiramiento.'], 'Arquear la espalda: aprieta el abdomen.', ['extensión tríceps', 'copa']],
  ['Fondos en banco', 'triceps', ['pecho'], 'Banco', ['Manos en el borde del banco, piernas delante.', 'Baja doblando los codos hacia atrás.', 'Sube empujando con los brazos.'], 'Bajar demasiado: puede cargar el hombro.', []],
  ['Press cerrado', 'triceps', ['pecho'], 'Barra y banco', ['Como el press banca pero con las manos a la anchura de los hombros.', 'Baja con los codos pegados al cuerpo.', 'Empuja hacia arriba.'], 'Juntar demasiado las manos: tensiona las muñecas.', ['press banca cerrado']],
  ['Sentadilla', 'cuadriceps', ['gluteo', 'femoral'], 'Barra', ['Barra apoyada en la parte alta de la espalda, pies a la anchura de los hombros.', 'Coge aire, aprieta el abdomen y baja como si te sentaras en una silla baja.', 'Rodillas en la dirección de las puntas de los pies.', 'Sube empujando el suelo con todo el pie.'], 'Que las rodillas se vayan hacia dentro al subir.', ['sentadilla con barra', 'squat', 'sentadillas']],
  ['Prensa', 'cuadriceps', ['gluteo'], 'Máquina', ['Espalda bien apoyada, pies a la anchura de la cadera.', 'Baja hasta que las rodillas formen unos 90°.', 'Empuja sin bloquear las rodillas arriba.'], 'Despegar la cadera del respaldo al bajar demasiado.', ['prensa de piernas', 'leg press', 'prensa horizontal']],
  ['Extensión de cuádriceps', 'cuadriceps', [], 'Máquina', ['Ajusta el respaldo para que la rodilla quede en el eje de la máquina.', 'Estira las piernas del todo.', 'Baja despacio.'], 'Subir con impulso y dejar caer el peso.', ['extensiones', 'extensión de piernas', 'leg extension']],
  ['Zancadas', 'cuadriceps', ['gluteo'], 'Mancuernas', ['Da un paso largo adelante.', 'Baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con la pierna de delante para volver.'], 'Que la rodilla de delante se vaya hacia dentro.', ['zancada', 'lunges']],
  ['Sentadilla búlgara', 'cuadriceps', ['gluteo'], 'Banco y mancuernas', ['Pie de atrás apoyado en un banco.', 'Baja recto hasta que el muslo de delante quede paralelo al suelo.', 'Sube empujando con el pie de delante.'], 'Poner el pie de delante demasiado cerca del banco.', ['búlgara', 'bulgara']],
  ['Hack squat', 'cuadriceps', ['gluteo'], 'Máquina', ['Espalda apoyada, pies en la mitad de la plataforma.', 'Baja hasta unos 90° o algo más si tu movilidad lo permite.', 'Empuja sin bloquear las rodillas.'], 'Levantar los talones.', ['hack', 'sentadilla hack']],
  ['Peso muerto rumano', 'femoral', ['gluteo', 'espalda'], 'Barra o mancuernas', ['De pie con el peso delante, rodillas apenas dobladas.', 'Lleva la cadera hacia atrás bajando el peso pegado a las piernas.', 'Baja hasta notar el estiramiento detrás del muslo y sube apretando glúteos.'], 'Doblar mucho las rodillas: entonces es una sentadilla.', ['rumano', 'rdl', 'peso muerto piernas rígidas']],
  ['Curl femoral tumbado', 'femoral', [], 'Máquina', ['Túmbate boca abajo con el rodillo justo encima de los tobillos.', 'Dobla las rodillas llevando los talones al culo.', 'Baja despacio.'], 'Levantar la cadera del banco.', ['femoral tumbado', 'leg curl']],
  ['Curl femoral sentado', 'femoral', [], 'Máquina', ['Siéntate con el rodillo detrás de los tobillos y otro sujetando los muslos.', 'Dobla las rodillas hacia abajo.', 'Vuelve despacio.'], 'Echarse hacia atrás para ayudarse.', ['femoral sentado']],
  ['Buenos días', 'femoral', ['espalda', 'gluteo'], 'Barra', ['Barra en la espalda como en la sentadilla.', 'Inclina el tronco hacia delante llevando la cadera atrás, espalda recta.', 'Sube apretando glúteos.'], 'Usar mucho peso: es un ejercicio de control.', ['good morning']],
  ['Hip thrust', 'gluteo', ['femoral'], 'Barra y banco', ['Espalda alta apoyada en el banco, barra sobre la cadera con almohadilla.', 'Empuja la cadera hacia arriba hasta quedar recto de rodillas a hombros.', 'Aprieta glúteos arriba un segundo y baja.'], 'Arquear la espalda baja en lugar de subir con la cadera.', ['puente con barra', 'empuje de cadera']],
  ['Puente de glúteo', 'gluteo', ['femoral'], 'Sin material', ['Tumbado boca arriba, rodillas dobladas y pies en el suelo.', 'Sube la cadera apretando glúteos.', 'Baja despacio.'], 'Empujar con la espalda en vez de con el glúteo.', ['puente']],
  ['Abducción', 'gluteo', [], 'Máquina', ['Siéntate con la espalda apoyada.', 'Abre las piernas contra la resistencia.', 'Cierra despacio.'], 'Cerrar de golpe dejando que el peso choque.', ['abductores', 'máquina de abductores']],
  ['Patada de glúteo', 'gluteo', ['femoral'], 'Polea o máquina', ['De pie o a cuatro patas, tobillera en la polea.', 'Lleva la pierna hacia atrás apretando el glúteo.', 'Vuelve sin arquear la espalda.'], 'Mover la espalda en vez de la cadera.', ['patada', 'glute kickback']],
  ['Gemelo de pie', 'gemelo', [], 'Máquina o escalón', ['Puntas de los pies en el borde, talones fuera.', 'Sube todo lo que puedas de puntillas.', 'Baja hasta notar el estiramiento.'], 'Hacerlo con rebote y recorrido corto.', ['gemelos', 'elevación de talones', 'calf raise']],
  ['Gemelo sentado', 'gemelo', [], 'Máquina', ['Siéntate con las rodillas bajo el rodillo.', 'Sube los talones todo lo posible.', 'Baja despacio.'], 'Recorrido corto: sube y baja del todo.', []],
  ['Crunch en polea', 'abdominales', [], 'Polea alta con cuerda', ['De rodillas frente a la polea, cuerda junto a la cabeza.', 'Encógete llevando el pecho hacia las rodillas.', 'Vuelve sin estirar del todo.'], 'Tirar con los brazos o sentarse sobre los talones.', ['crunch polea']],
  ['Elevación de piernas', 'abdominales', [], 'Barra o banco', ['Colgado o tumbado, piernas juntas.', 'Sube las piernas sin balancearte.', 'Baja despacio sin tocar el suelo.'], 'Balancearse para subir.', ['elevaciones de piernas', 'leg raise']],
  ['Plancha', 'abdominales', ['hombros'], 'Sin material', ['Apoya antebrazos y puntas de los pies.', 'Cuerpo recto de la cabeza a los talones.', 'Aprieta abdomen y glúteos y aguanta.'], 'Dejar caer la cadera o subirla demasiado.', ['plank']],
  ['Rueda abdominal', 'abdominales', ['hombros'], 'Rueda', ['De rodillas con la rueda delante.', 'Rueda hacia delante con el abdomen apretado.', 'Vuelve sin arquear la espalda.'], 'Ir demasiado lejos y arquear la espalda baja.', ['rueda']],
  ['Curl de muñeca', 'antebrazo', [], 'Barra o mancuernas', ['Antebrazos apoyados en los muslos o un banco.', 'Sube el peso doblando solo las muñecas.', 'Baja despacio.'], 'Mover los antebrazos.', ['curl muñeca']],
  ['Paseo del granjero', 'antebrazo', ['hombros', 'abdominales'], 'Mancuernas pesadas', ['Coge una mancuerna pesada en cada mano.', 'Camina con pasos cortos, espalda recta y hombros atrás.', 'Aguanta el tiempo o la distancia que te marques.'], 'Encorvarse hacia delante.', ['farmer walk', 'paseo granjero']],
].map(([n, g, otros, mat, pasos, error, alias]) => ({n, g, otros, mat, pasos, error, alias}));

/* ---------- movimiento y material de cada ejercicio (para la animación y los filtros) ---------- */
const MOV = {
  'Press banca': ['banca', 'barra'], 'Press inclinado con mancuernas': ['inclinado', 'manc'], 'Press inclinado con barra': ['inclinado', 'barra'], 'Aperturas en polea': ['aperturasP', 'polea'],
  'Fondos': ['fondos', 'corporal'], 'Pec deck': ['pecdeck', 'maquina'], 'Flexiones': ['flexion', 'corporal'], 'Jalón al pecho': ['jalon', 'polea'], 'Dominadas': ['dominada', 'corporal'],
  'Remo con barra': ['remoInc', 'barra'], 'Remo con mancuerna': ['remoInc', 'manc'], 'Remo en polea baja': ['remoPolea', 'polea'], 'Remo en T': ['remoInc', 'barra'], 'Pullover en polea': ['pulloverP', 'polea'],
  'Peso muerto': ['pesoMuerto', 'barra'], 'Press militar': ['pressHombroPie', 'barra'], 'Press de hombros con mancuernas': ['pressHombro', 'manc'], 'Press Arnold': ['pressHombro', 'manc'],
  'Elevaciones laterales': ['lateral', 'manc'], 'Elevaciones frontales': ['frontal', 'manc'], 'Pájaros': ['pajaro', 'manc'], 'Face pull': ['facePull', 'polea'], 'Curl con barra': ['curl', 'barra'],
  'Curl martillo': ['curl', 'manc'], 'Curl inclinado': ['curlInc', 'manc'], 'Curl en polea': ['curl', 'polea'], 'Curl predicador': ['curlPred', 'barra'], 'Extensión de tríceps en polea': ['pushdown', 'polea'],
  'Press francés': ['skull', 'barra'], 'Extensión por encima de la cabeza': ['overhead', 'manc'], 'Fondos en banco': ['fondosBanco', 'corporal'], 'Press cerrado': ['banca', 'barra'], 'Sentadilla': ['sentadilla', 'barra'],
  'Prensa': ['prensa', 'maquina'], 'Extensión de cuádriceps': ['extension', 'maquina'], 'Zancadas': ['zancada', 'manc'], 'Sentadilla búlgara': ['bulgara', 'manc'], 'Hack squat': ['hack', 'maquina'],
  'Peso muerto rumano': ['rdl', 'barra'], 'Curl femoral tumbado': ['curlTumbado', 'maquina'], 'Curl femoral sentado': ['curlSentado', 'maquina'], 'Buenos días': ['buenosDias', 'barra'], 'Hip thrust': ['hipThrust', 'barra'],
  'Puente de glúteo': ['puente', 'corporal'], 'Abducción': ['abduccion', 'maquina'], 'Patada de glúteo': ['patada', 'polea'], 'Gemelo de pie': ['gemelo', 'maquina'], 'Gemelo sentado': ['gemeloSentado', 'maquina'],
  'Crunch en polea': ['crunchPolea', 'polea'], 'Elevación de piernas': ['piernasColgado', 'corporal'], 'Plancha': ['plancha', 'corporal'], 'Rueda abdominal': ['rueda', 'corporal'], 'Curl de muñeca': ['muneca', 'barra'],
  'Paseo del granjero': ['paseo', 'manc'],
};
/* se completa al cargar la página, cuando ya existen GRUPO y norm */
function completarBiblio() {
  for (const x of BIBLIO) { x.equipo = x.mat; [x.pat, x.mat] = MOV[x.n] || ['curl', 'corporal']; }
/* la técnica de cada movimiento, en corto; vale para todas sus variantes */
const PASOS_PAT = {
  banca: [['Túmbate con los ojos debajo del agarre y los pies firmes.', 'Junta las escápulas y baja controlado hasta rozar el pecho.', 'Empuja hacia arriba sin despegar la espalda.'], 'Rebotar en el pecho o abrir mucho los codos.'],
  inclinado: [['Respaldo a unos 30°, espalda y cabeza apoyadas.', 'Baja hacia la parte alta del pecho con los codos algo cerrados.', 'Empuja hacia arriba hasta casi estirar los brazos.'], 'Subir demasiado el respaldo: trabaja más el hombro.'],
  aperturasT: [['Tumbado, brazos arriba con los codos un poco doblados.', 'Abre los brazos en arco hasta notar el estiramiento.', 'Cierra apretando el pecho, sin chocar el peso.'], 'Estirar del todo los codos y bajar demasiado.'],
  pressSentado: [['Ajusta el asiento para que los agarres queden a la altura del pecho.', 'Espalda pegada al respaldo, escápulas juntas.', 'Empuja hacia delante sin bloquear los codos y vuelve despacio.'], 'Despegar la espalda o subir los hombros.'],
  pecdeck: [['Ajusta el asiento para que los brazos queden a la altura del pecho.', 'Cierra los brazos delante sin bloquear los codos.', 'Abre despacio hasta notar el estiramiento.'], 'Llevar los brazos demasiado atrás.'],
  aperturasP: [['Poleas a la altura que toque, un pie adelantado.', 'Codos un poco doblados y fijos durante todo el movimiento.', 'Junta las manos delante del pecho y vuelve despacio.'], 'Convertirlo en un press doblando los codos.'],
  flexion: [['Manos algo más abiertas que los hombros, cuerpo recto.', 'Baja hasta casi tocar el suelo con el pecho.', 'Empuja sin que la cadera se hunda.'], 'Dejar caer la cadera o no bajar lo suficiente.'],
  fondos: [['Sujétate con los brazos estirados.', 'Baja doblando los codos hasta unos 90°.', 'Sube empujando sin balancearte.'], 'Bajar demasiado y forzar el hombro.'],
  fondosBanco: [['Manos en el borde del banco, piernas delante.', 'Baja doblando los codos, espalda cerca del banco.', 'Sube estirando los brazos.'], 'Abrir los codos hacia fuera.'],
  fondosMaq: [['Ajusta el asiento y coge los agarres a los lados.', 'Empuja hacia abajo hasta estirar los brazos.', 'Vuelve despacio hasta unos 90°.'], 'Subir los hombros hacia las orejas.'],
  jalon: [['Muslos sujetos bajo los rodillos, agarre algo más ancho que los hombros.', 'Saca pecho y tira llevando los codos hacia abajo.', 'Sube despacio hasta estirar los brazos.'], 'Echarse muy atrás o tirar con los brazos en vez de con la espalda.'],
  dominada: [['Cuélgate con los brazos estirados.', 'Saca pecho y tira llevando los codos hacia las costillas.', 'Baja del todo y controlado.'], 'Balancearse para subir.'],
  remoPolea: [['Siéntate con las rodillas un poco dobladas y la espalda recta.', 'Tira hacia el abdomen juntando las escápulas.', 'Estira los brazos sin redondear la espalda.'], 'Balancear el tronco adelante y atrás.'],
  remoMaq: [['Ajusta el asiento para que los agarres queden a la altura del pecho, pecho apoyado si lo tiene.', 'Tira llevando los codos atrás y junta las escápulas.', 'Vuelve despacio estirando los brazos.'], 'Encoger los hombros al tirar.'],
  remoInc: [['Rodillas un poco dobladas, tronco inclinado con la espalda recta.', 'Lleva el peso hacia el ombligo con los codos pegados.', 'Baja controlado sin redondear la espalda.'], 'Redondear la espalda o levantar el tronco para subir.'],
  remoInv: [['Túmbate bajo una barra a la altura de la cadera y agárrala.', 'Cuerpo recto, tira hasta llevar el pecho a la barra.', 'Baja despacio hasta estirar los brazos.'], 'Dejar caer la cadera.'],
  pulloverP: [['De pie frente a la polea alta, brazos casi estirados.', 'Baja la barra o la cuerda en arco hasta los muslos.', 'Vuelve despacio arriba.'], 'Doblar los codos y convertirlo en un jalón.'],
  pullover: [['Tumbado, peso sobre el pecho con los brazos casi estirados.', 'Bájalo en arco por detrás de la cabeza.', 'Vuelve arriba sin doblar los codos.'], 'Bajar demasiado y arquear la espalda.'],
  pesoMuerto: [['Pies a la anchura de la cadera, el peso pegado a las espinillas.', 'Espalda recta, empuja el suelo con las piernas.', 'Termina de pie apretando glúteos, baja controlado.'], 'Redondear la espalda baja.'],
  rdl: [['De pie con el peso delante, rodillas apenas dobladas.', 'Lleva la cadera hacia atrás bajando el peso pegado a las piernas.', 'Sube apretando glúteos cuando notes el femoral.'], 'Doblar mucho las rodillas o redondear la espalda.'],
  buenosDias: [['Peso sobre la espalda alta, rodillas un poco dobladas.', 'Inclina el tronco llevando la cadera atrás, espalda recta.', 'Sube apretando glúteos.'], 'Bajar demasiado con la espalda redonda.'],
  hiper: [['Apoya la cadera en el banco y sujeta los tobillos.', 'Baja el tronco con la espalda recta.', 'Sube hasta quedar en línea con las piernas, sin pasarte.'], 'Arquear de más la espalda arriba.'],
  encogimiento: [['De pie, peso a los lados con los brazos estirados.', 'Sube los hombros hacia las orejas.', 'Aguanta un segundo y baja despacio.'], 'Girar los hombros en círculo.'],
  pressHombro: [['Sentado con la espalda apoyada, agarres a la altura de los hombros.', 'Empuja hacia arriba sin arquear la espalda.', 'Baja hasta la altura de las orejas.'], 'Arquear la zona lumbar.'],
  pressHombroPie: [['De pie, abdomen y glúteos apretados, peso a la altura de los hombros.', 'Empuja hacia arriba pasando cerca de la cara.', 'Baja controlado a los hombros.'], 'Echar la cadera adelante y arquear la espalda.'],
  frontal: [['De pie, peso delante de los muslos.', 'Sube los brazos al frente hasta la altura de los hombros.', 'Baja despacio.'], 'Balancearse para subir.'],
  pajaro: [['Inclina el tronco con la espalda recta.', 'Abre los brazos hacia los lados con los codos un poco doblados.', 'Baja despacio.'], 'Usar demasiado peso y tirar con la espalda.'],
  pajaroMaq: [['Siéntate mirando al respaldo, agarres a la altura de los hombros.', 'Abre los brazos hacia atrás sin doblar mucho los codos.', 'Vuelve despacio al frente.'], 'Encoger los hombros.'],
  facePull: [['Polea a la altura de la cara con cuerda.', 'Tira hacia la cara separando las manos y llevando los codos altos.', 'Vuelve despacio.'], 'Tirar con los codos bajos, hacia el pecho.'],
  remoMenton: [['De pie, agarre a la anchura de los hombros.', 'Sube el peso pegado al cuerpo llevando los codos altos.', 'Para a la altura del pecho y baja despacio.'], 'Subir demasiado y pinzar el hombro.'],
  curl: [['De pie, codos pegados al cuerpo.', 'Sube el peso doblando solo los codos.', 'Baja despacio hasta estirar los brazos.'], 'Balancear el cuerpo o adelantar los codos.'],
  curlPred: [['Brazos apoyados en el atril, axilas pegadas al borde.', 'Sube el peso doblando los codos.', 'Baja despacio sin estirar del todo de golpe.'], 'Despegar los brazos del apoyo.'],
  curlInc: [['Respaldo a unos 45°, brazos colgando.', 'Sube sin adelantar los codos.', 'Baja hasta estirar del todo.'], 'Adelantar los hombros al subir.'],
  curlAlto: [['Entre dos poleas altas, brazos en cruz.', 'Dobla los codos llevando las manos hacia la cabeza.', 'Estira despacio sin bajar los codos.'], 'Bajar los codos al tirar.'],
  pushdown: [['De pie frente a la polea alta, codos pegados al cuerpo.', 'Estira los brazos hacia abajo del todo.', 'Sube despacio hasta unos 90°, sin mover los codos.'], 'Mover los codos o echarse encima.'],
  overhead: [['Peso o cuerda por detrás de la cabeza, codos apuntando arriba.', 'Estira los brazos hacia arriba.', 'Baja despacio detrás de la cabeza.'], 'Abrir mucho los codos.'],
  skull: [['Tumbado, brazos verticales sobre el pecho.', 'Dobla solo los codos bajando hacia la frente.', 'Estira de nuevo sin mover los codos.'], 'Abrir los codos hacia fuera.'],
  patadaTri: [['Tronco inclinado, codo pegado al costado y alto.', 'Estira el brazo hacia atrás del todo.', 'Vuelve despacio hasta 90°.'], 'Mover el hombro en vez de solo el codo.'],
  extTriMaq: [['Ajusta el asiento para que los codos queden apoyados y alineados con el eje.', 'Estira los brazos del todo.', 'Vuelve despacio.'], 'Levantar los codos del apoyo.'],
  sentadilla: [['Pies a la anchura de los hombros, puntas un poco hacia fuera.', 'Baja llevando la cadera atrás y abajo, rodillas hacia las puntas.', 'Sube empujando el suelo con todo el pie.'], 'Que las rodillas se metan hacia dentro.'],
  sentadillaF: [['Peso delante, a la altura del pecho, codos altos.', 'Baja recto, tronco lo más vertical posible.', 'Sube empujando con todo el pie.'], 'Dejar caer los codos y redondear la espalda.'],
  hack: [['Espalda apoyada, pies en la mitad de la plataforma.', 'Baja hasta unos 90° o algo más si puedes.', 'Empuja sin bloquear las rodillas.'], 'Despegar los talones.'],
  prensa: [['Espalda y cadera bien apoyadas, pies a la anchura de los hombros.', 'Baja hasta unos 90° sin que se despegue la cadera.', 'Empuja sin bloquear las rodillas.'], 'Bajar tanto que se levante la cadera.'],
  extension: [['Ajusta el respaldo para que la rodilla quede en el eje de la máquina.', 'Rodillo sobre los tobillos, estira las piernas.', 'Aprieta arriba un segundo y baja despacio.'], 'Dar un tirón o levantar la cadera.'],
  curlTumbado: [['Túmbate boca abajo con el rodillo encima de los tobillos.', 'Dobla las rodillas llevando los talones al culo.', 'Baja despacio.'], 'Levantar la cadera del banco.'],
  curlSentado: [['Rodillo detrás de los tobillos y otro sujetando los muslos.', 'Dobla las rodillas hacia abajo.', 'Vuelve despacio.'], 'Echarse hacia atrás para ayudar.'],
  curlPie: [['De pie apoyado en la máquina, rodillo detrás del tobillo.', 'Dobla la rodilla llevando el talón al glúteo.', 'Baja despacio.'], 'Mover la cadera al subir.'],
  zancada: [['De pie, da un paso largo.', 'Baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con la pierna de delante para volver.'], 'Que la rodilla de delante se vaya hacia dentro.'],
  bulgara: [['Pie de atrás apoyado en un banco.', 'Baja recto hasta que el muslo de delante quede paralelo al suelo.', 'Sube empujando con el talón de delante.'], 'Quedarte demasiado cerca del banco.'],
  hipThrust: [['Espalda alta apoyada en el banco, peso sobre la cadera.', 'Empuja la cadera arriba hasta quedar recto de rodillas a hombros.', 'Aprieta glúteos arriba y baja controlado.'], 'Arquear la espalda en vez de subir con la cadera.'],
  puente: [['Tumbado boca arriba, rodillas dobladas y pies en el suelo.', 'Sube la cadera apretando glúteos.', 'Baja despacio.'], 'Empujar con la espalda baja.'],
  patada: [['Tobillera en la polea o pie en la plataforma, tronco algo inclinado.', 'Lleva la pierna hacia atrás apretando el glúteo.', 'Vuelve sin arquear la espalda.'], 'Arquear la zona lumbar.'],
  swing: [['Pies algo más abiertos que la cadera, peso entre las piernas.', 'Empuja la cadera adelante y deja que el peso suba al frente.', 'Déjalo caer y vuelve a llevar la cadera atrás.'], 'Subir el peso con los brazos o hacer una sentadilla.'],
  gemelo: [['Puntas de los pies en el borde, talones fuera.', 'Sube todo lo que puedas de puntillas.', 'Baja hasta notar el estiramiento.'], 'Hacerlo con rebote y recorrido corto.'],
  gemeloSentado: [['Siéntate con las rodillas bajo el rodillo.', 'Sube los talones todo lo posible.', 'Baja despacio.'], 'Recorrido corto.'],
  gemeloPrensa: [['Piernas estiradas, solo la punta del pie en la plataforma.', 'Empuja con las puntas estirando los tobillos.', 'Vuelve despacio hasta notar el estiramiento.'], 'Doblar las rodillas.'],
  crunch: [['Tumbado, rodillas dobladas, manos junto a la cabeza.', 'Despega los hombros del suelo encogiendo el abdomen.', 'Baja despacio sin tirar del cuello.'], 'Tirar de la cabeza con las manos.'],
  crunchPolea: [['De rodillas frente a la polea, cuerda junto a la cabeza.', 'Encógete llevando el pecho hacia las rodillas.', 'Vuelve sin estirar del todo.'], 'Bajar la cadera en vez de encoger el abdomen.'],
  crunchMaq: [['Ajusta el asiento y sujeta los agarres.', 'Encoge el tronco hacia delante con el abdomen.', 'Vuelve despacio.'], 'Tirar con los brazos.'],
  piernasColgado: [['Colgado de la barra, piernas juntas.', 'Sube las piernas sin balancearte.', 'Baja despacio.'], 'Balancearse para subir.'],
  rodillasParalelas: [['Antebrazos apoyados, espalda pegada al respaldo.', 'Sube las rodillas hacia el pecho.', 'Baja despacio sin balancear.'], 'Usar el impulso.'],
  piernasSuelo: [['Tumbado boca arriba, manos junto al cuerpo.', 'Sube las piernas estiradas hasta la vertical.', 'Baja despacio sin tocar el suelo.'], 'Arquear la espalda baja.'],
  plancha: [['Apoya antebrazos y puntas de los pies.', 'Cuerpo recto de la cabeza a los talones.', 'Aprieta abdomen y glúteos y aguanta.'], 'Dejar caer la cadera.'],
  escaladores: [['En posición de flexión, brazos estirados.', 'Lleva una rodilla al pecho y cambia de pierna rápido.', 'Mantén la cadera baja.'], 'Subir mucho la cadera.'],
  rueda: [['De rodillas con la rueda delante.', 'Rueda hacia delante con el abdomen apretado.', 'Vuelve sin arquear la espalda.'], 'Ir demasiado lejos y hundir la espalda.'],
  lenador: [['De lado a la polea, brazos estirados.', 'Tira en diagonal girando el tronco, de arriba abajo o al revés.', 'Vuelve despacio.'], 'Girar solo con los brazos.'],
  nordico: [['De rodillas con los tobillos sujetos.', 'Déjate caer hacia delante despacio con el cuerpo recto.', 'Frena con los femorales todo lo que puedas.'], 'Doblar la cadera.'],
  paseo: [['Coge un peso pesado en cada mano.', 'Camina con pasos cortos, espalda recta y hombros atrás.', 'Aguanta el tiempo o la distancia que toque.'], 'Encorvarse.'],
  muneca: [['Antebrazos apoyados en los muslos o un banco.', 'Sube el peso doblando solo las muñecas.', 'Baja despacio.'], 'Mover los antebrazos.'],
  lateral: [['De pie, peso a los lados con los codos un poco doblados.', 'Sube los brazos hacia los lados hasta la altura de los hombros.', 'Baja despacio.'], 'Subir los hombros hacia las orejas.'],
  abduccion: [['Siéntate con la espalda apoyada y los almohadillas por fuera de las rodillas.', 'Abre las piernas contra la resistencia.', 'Cierra despacio.'], 'Cerrar de golpe.'],
  aduccion: [['Siéntate con las almohadillas por dentro de las rodillas.', 'Cierra las piernas apretando.', 'Abre despacio hasta notar el estiramiento.'], 'Abrir demasiado rápido.'],
  abduccionPie: [['De pie de lado, tobillera o banda en el tobillo de fuera.', 'Separa la pierna hacia el lado sin inclinarte.', 'Vuelve despacio.'], 'Inclinar el tronco para subir más.'],
};
const PREP = {maquina: 'Ajusta el asiento y los apoyos a tu medida antes de cargar.', discos: 'Carga los discos por igual a cada lado y ajusta el asiento.', polea: 'Pon la polea a la altura que toca y elige el agarre.', smith: 'Pon la barra a la altura de partida y quita el seguro al empezar.'};
/* [nombre, grupo, otros músculos, material, movimiento, otros nombres] */
const MAS = [
  /* pecho */
  ['Press banca con mancuernas', 'pecho', 'triceps hombros', 'manc', 'banca', 'press plano mancuernas|press pecho mancuernas'],
  ['Press banca en multipower', 'pecho', 'triceps hombros', 'smith', 'banca', 'press banca smith|press plano smith'],
  ['Press declinado', 'pecho', 'triceps', 'barra', 'banca', 'press declinado barra|banca declinada'],
  ['Press declinado con mancuernas', 'pecho', 'triceps', 'manc', 'banca', ''],
  ['Press inclinado en multipower', 'pecho', 'hombros triceps', 'smith', 'inclinado', 'press inclinado smith'],
  ['Press de pecho en máquina', 'pecho', 'triceps hombros', 'maquina', 'pressSentado', 'chest press|press pecho sentado|press horizontal máquina'],
  ['Press de pecho convergente', 'pecho', 'triceps hombros', 'discos', 'pressSentado', 'hammer press|press hammer|iso lateral chest press|press convergente'],
  ['Press inclinado en máquina', 'pecho', 'hombros triceps', 'maquina', 'pressSentado', 'incline chest press|press inclinado sentado'],
  ['Press inclinado convergente', 'pecho', 'hombros triceps', 'discos', 'pressSentado', 'hammer inclinado|incline hammer'],
  ['Press declinado en máquina', 'pecho', 'triceps', 'maquina', 'pressSentado', 'decline press máquina'],
  ['Aperturas con mancuernas', 'pecho', 'hombros', 'manc', 'aperturasT', 'flyes|aperturas planas|cristos'],
  ['Aperturas inclinadas con mancuernas', 'pecho', 'hombros', 'manc', 'aperturasT', 'flyes inclinados'],
  ['Cruce de poleas', 'pecho', 'hombros', 'polea', 'aperturasP', 'crossover|cruces en polea|cable crossover|contractora en polea'],
  ['Aperturas en polea baja', 'pecho', 'hombros', 'polea', 'aperturasP', 'cruce de poleas de abajo arriba|low to high'],
  ['Aperturas en polea alta', 'pecho', 'hombros', 'polea', 'aperturasP', 'cruce de poleas de arriba abajo|high to low'],
  ['Aperturas en polea tumbado', 'pecho', 'hombros', 'polea', 'aperturasT', 'aperturas en banco con poleas'],
  ['Press en polea de pie', 'pecho', 'triceps hombros', 'polea', 'aperturasP', 'press de pecho en polea|cable press'],
  ['Press de pecho en polea unilateral', 'pecho', 'triceps', 'polea', 'aperturasP', 'press unilateral polea'],
  ['Flexiones inclinadas', 'pecho', 'triceps', 'corporal', 'flexion', 'flexiones en banco'],
  ['Flexiones declinadas', 'pecho', 'hombros triceps', 'corporal', 'flexion', 'flexiones pies elevados'],
  ['Fondos asistidos en máquina', 'pecho', 'triceps', 'maquina', 'fondos', 'gravitron fondos|dips asistidos'],
  ['Pullover con mancuerna', 'pecho', 'espalda', 'manc', 'pullover', 'pull over'],
  ['Press con kettlebell en suelo', 'pecho', 'triceps', 'kb', 'banca', 'floor press'],
  /* espalda */
  ['Jalón al pecho agarre estrecho', 'espalda', 'biceps', 'polea', 'jalon', 'jalón con triángulo|jalón cerrado|jalón agarre neutro'],
  ['Jalón al pecho agarre supino', 'espalda', 'biceps', 'polea', 'jalon', 'jalón supino|jalón invertido'],
  ['Jalón unilateral en polea', 'espalda', 'biceps', 'polea', 'jalon', 'jalón a una mano'],
  ['Jalón en máquina', 'espalda', 'biceps', 'maquina', 'jalon', 'lat pulldown máquina|jalón sentado máquina'],
  ['Jalón convergente', 'espalda', 'biceps', 'discos', 'jalon', 'high row|hammer jalón|iso lateral pulldown|jalón hammer'],
  ['Dominadas asistidas en máquina', 'espalda', 'biceps', 'maquina', 'dominada', 'gravitron|dominadas asistidas|assisted pull up'],
  ['Dominadas supinas', 'espalda', 'biceps', 'corporal', 'dominada', 'chin up|dominadas agarre supino'],
  ['Dominadas agarre neutro', 'espalda', 'biceps', 'corporal', 'dominada', 'dominadas paralelas'],
  ['Remo sentado en máquina', 'espalda', 'biceps', 'maquina', 'remoMaq', 'seated row|remo máquina|remo bajo máquina'],
  ['Remo convergente', 'espalda', 'biceps', 'discos', 'remoMaq', 'hammer row|remo hammer|iso lateral row|low row'],
  ['Remo con pecho apoyado', 'espalda', 'biceps', 'manc', 'remoInc', 'chest supported row|remo en banco inclinado|remo foca'],
  ['Remo en máquina con apoyo de pecho', 'espalda', 'biceps', 'maquina', 'remoMaq', 'remo t con apoyo|t bar row máquina'],
  ['Remo en T con apoyo', 'espalda', 'biceps', 'discos', 'remoInc', 'remo t bar|t bar row'],
  ['Remo en multipower', 'espalda', 'biceps', 'smith', 'remoInc', 'remo smith'],
  ['Remo Pendlay', 'espalda', 'biceps', 'barra', 'remoInc', 'pendlay row'],
  ['Remo unilateral en polea', 'espalda', 'biceps', 'polea', 'remoPolea', 'remo a una mano en polea'],
  ['Remo en polea agarre abierto', 'espalda', 'hombros', 'polea', 'remoPolea', 'remo barra ancha polea'],
  ['Remo en polea alta', 'espalda', 'hombros', 'polea', 'facePull', 'remo alto polea|high cable row'],
  ['Remo invertido', 'espalda', 'biceps', 'corporal', 'remoInv', 'australian pull up|remo australiano'],
  ['Remo con kettlebell', 'espalda', 'biceps', 'kb', 'remoInc', ''],
  ['Pullover en polea con cuerda', 'espalda', 'tronco', 'polea', 'pulloverP', 'jalón con brazos rectos|straight arm pulldown'],
  ['Pullover en máquina', 'espalda', '', 'maquina', 'pulloverP', 'pullover máquina'],
  ['Peso muerto en rack', 'espalda', 'gluteo femoral', 'barra', 'rdl', 'rack pull'],
  ['Peso muerto con mancuernas', 'espalda', 'gluteo femoral', 'manc', 'pesoMuerto', ''],
  ['Peso muerto con barra hexagonal', 'espalda', 'cuadriceps gluteo', 'barra', 'pesoMuerto', 'trap bar|hex bar'],
  ['Hiperextensiones', 'espalda', 'gluteo femoral', 'corporal', 'hiper', 'lumbares|extensión lumbar|banco romano|back extension'],
  ['Extensión lumbar en máquina', 'espalda', 'gluteo', 'maquina', 'hiper', 'lumbar máquina'],
  ['Encogimientos con barra', 'espalda', 'hombros', 'barra', 'encogimiento', 'shrugs|trapecio con barra'],
  ['Encogimientos con mancuernas', 'espalda', 'hombros', 'manc', 'encogimiento', 'shrugs mancuernas|trapecio mancuernas'],
  ['Encogimientos en máquina', 'espalda', 'hombros', 'maquina', 'encogimiento', 'trapecio máquina'],
  ['Encogimientos en polea', 'espalda', 'hombros', 'polea', 'encogimiento', 'trapecio polea'],
  ['Encogimientos en multipower', 'espalda', 'hombros', 'smith', 'encogimiento', 'trapecio smith'],
  /* hombros */
  ['Press de hombros en máquina', 'hombros', 'triceps', 'maquina', 'pressHombro', 'shoulder press|press militar máquina|press hombro sentado'],
  ['Press de hombros convergente', 'hombros', 'triceps', 'discos', 'pressHombro', 'hammer hombro|press hombro hammer'],
  ['Press militar en multipower', 'hombros', 'triceps', 'smith', 'pressHombro', 'press militar smith'],
  ['Press militar sentado con barra', 'hombros', 'triceps', 'barra', 'pressHombro', ''],
  ['Press de hombros con kettlebell', 'hombros', 'triceps', 'kb', 'pressHombroPie', ''],
  ['Press de hombros en polea', 'hombros', 'triceps', 'polea', 'pressHombro', ''],
  ['Elevaciones laterales en polea', 'hombros', '', 'polea', 'lateral', 'laterales en polea|elevación lateral unilateral polea'],
  ['Elevaciones laterales en máquina', 'hombros', '', 'maquina', 'lateral', 'laterales máquina|lateral raise máquina'],
  ['Elevaciones laterales sentado', 'hombros', '', 'manc', 'lateral', ''],
  ['Elevaciones frontales en polea', 'hombros', '', 'polea', 'frontal', 'frontales polea'],
  ['Elevaciones frontales con disco', 'hombros', '', 'disco', 'frontal', 'frontal con disco'],
  ['Elevaciones frontales con barra', 'hombros', '', 'barra', 'frontal', ''],
  ['Pájaros en máquina', 'hombros', 'espalda', 'maquina', 'pajaroMaq', 'reverse pec deck|contractora inversa|deltoides posterior máquina|aperturas inversas'],
  ['Pájaros en polea', 'hombros', 'espalda', 'polea', 'pajaro', 'cruce de poleas inverso|reverse cable fly'],
  ['Remo al mentón', 'hombros', 'espalda', 'barra', 'remoMenton', 'upright row|remo vertical|remo al cuello'],
  ['Remo al mentón en polea', 'hombros', 'espalda', 'polea', 'remoMenton', 'remo vertical polea'],
  ['Remo al mentón con mancuernas', 'hombros', 'espalda', 'manc', 'remoMenton', ''],
  ['Face pull con banda', 'hombros', 'espalda', 'banda', 'facePull', ''],
  ['Rotación externa en polea', 'hombros', '', 'polea', 'facePull', 'manguito rotador|rotadores'],
  /* bíceps */
  ['Curl con mancuernas', 'biceps', 'antebrazo', 'manc', 'curl', 'curl alterno|curl bíceps mancuernas'],
  ['Curl con barra Z', 'biceps', 'antebrazo', 'barra', 'curl', 'barra z|curl ez'],
  ['Curl concentrado', 'biceps', '', 'manc', 'curlPred', 'curl de concentración'],
  ['Curl en máquina', 'biceps', '', 'maquina', 'curlPred', 'curl scott máquina|bíceps máquina|curl predicador máquina'],
  ['Curl predicador con mancuerna', 'biceps', '', 'manc', 'curlPred', 'curl scott mancuerna'],
  ['Curl en polea con barra', 'biceps', 'antebrazo', 'polea', 'curl', 'curl polea baja barra'],
  ['Curl en polea con cuerda', 'biceps', 'antebrazo', 'polea', 'curl', 'curl martillo en polea|curl cuerda'],
  ['Curl unilateral en polea', 'biceps', '', 'polea', 'curl', 'curl a una mano polea'],
  ['Curl en polea alta', 'biceps', '', 'polea', 'curlAlto', 'curl doble polea|curl crucifijo|curl en cruz'],
  ['Curl bayesiano', 'biceps', '', 'polea', 'curl', 'curl en polea por detrás|bayesian curl'],
  ['Curl predicador en polea', 'biceps', '', 'polea', 'curlPred', 'scott en polea'],
  ['Curl araña', 'biceps', '', 'barra', 'curlPred', 'spider curl'],
  ['Curl martillo cruzado', 'biceps', 'antebrazo', 'manc', 'curl', 'cross body hammer curl'],
  ['Curl en banco inclinado con polea', 'biceps', '', 'polea', 'curlInc', ''],
  ['Curl con kettlebell', 'biceps', 'antebrazo', 'kb', 'curl', ''],
  ['Curl con banda', 'biceps', '', 'banda', 'curl', 'curl con goma'],
  /* tríceps: muchas variantes en polea */
  ['Extensión de tríceps con cuerda', 'triceps', '', 'polea', 'pushdown', 'jalón de tríceps con cuerda|pushdown cuerda|tríceps cuerda|polea tríceps cuerda'],
  ['Extensión de tríceps con barra recta', 'triceps', '', 'polea', 'pushdown', 'pushdown barra|tríceps barra polea|jalón tríceps barra'],
  ['Extensión de tríceps con barra V', 'triceps', '', 'polea', 'pushdown', 'pushdown v|barra en v tríceps'],
  ['Extensión de tríceps agarre invertido', 'triceps', '', 'polea', 'pushdown', 'pushdown supino|tríceps polea supino'],
  ['Extensión de tríceps unilateral en polea', 'triceps', '', 'polea', 'pushdown', 'tríceps a una mano polea|pushdown unilateral'],
  ['Extensión de tríceps sentado en polea', 'triceps', '', 'polea', 'pushdown', 'tríceps polea sentado'],
  ['Extensión de tríceps de rodillas en polea', 'triceps', '', 'polea', 'pushdown', ''],
  ['Extensión por encima de la cabeza en polea', 'triceps', '', 'polea', 'overhead', 'extensión overhead polea|tríceps tras nuca polea|francés en polea de pie'],
  ['Extensión por encima de la cabeza sentado en polea', 'triceps', '', 'polea', 'overhead', 'overhead sentado polea'],
  ['Extensión por encima de la cabeza unilateral en polea', 'triceps', '', 'polea', 'overhead', 'overhead a una mano polea'],
  ['Extensión de tríceps cruzada en polea', 'triceps', '', 'polea', 'pushdown', 'cross cable extension'],
  ['Patada de tríceps en polea', 'triceps', '', 'polea', 'patadaTri', 'kickback en polea'],
  ['Press francés en polea', 'triceps', '', 'polea', 'skull', 'skull crusher polea|francés tumbado polea'],
  ['Patada de tríceps con mancuerna', 'triceps', '', 'manc', 'patadaTri', 'kickback|patada tríceps'],
  ['Press francés con mancuernas', 'triceps', '', 'manc', 'skull', 'francés mancuernas'],
  ['Press francés con barra Z', 'triceps', '', 'barra', 'skull', 'rompecráneos|skull crusher'],
  ['Extensión por encima de la cabeza con mancuerna sentado', 'triceps', '', 'manc', 'overhead', 'copa|extensión copa|tríceps tras nuca mancuerna'],
  ['Extensión de tríceps en máquina', 'triceps', '', 'maquina', 'extTriMaq', 'tríceps máquina|extensión tríceps sentado máquina'],
  ['Fondos en máquina', 'triceps', 'pecho', 'maquina', 'fondosMaq', 'dip machine|tríceps press máquina|fondos sentado'],
  ['Press cerrado en multipower', 'triceps', 'pecho', 'smith', 'banca', 'press estrecho smith'],
  ['Flexiones diamante', 'triceps', 'pecho', 'corporal', 'flexion', 'flexiones cerradas'],
  ['Extensión de tríceps con banda', 'triceps', '', 'banda', 'pushdown', 'tríceps con goma'],
  /* cuádriceps */
  ['Sentadilla en multipower', 'cuadriceps', 'gluteo', 'smith', 'sentadilla', 'sentadilla smith'],
  ['Sentadilla frontal', 'cuadriceps', 'gluteo abdominales', 'barra', 'sentadillaF', 'front squat'],
  ['Sentadilla goblet', 'cuadriceps', 'gluteo', 'kb', 'sentadillaF', 'sentadilla copa|goblet squat'],
  ['Sentadilla con mancuernas', 'cuadriceps', 'gluteo', 'manc', 'sentadilla', ''],
  ['Sentadilla péndulo', 'cuadriceps', 'gluteo', 'maquina', 'hack', 'pendulum squat|péndulo'],
  ['Sentadilla en máquina con cinturón', 'cuadriceps', 'gluteo', 'maquina', 'sentadilla', 'belt squat'],
  ['Sentadilla jaca inversa', 'cuadriceps', 'gluteo', 'maquina', 'hack', 'hack inverso|reverse hack'],
  ['Sentadilla en V', 'cuadriceps', 'gluteo', 'discos', 'hack', 'v squat'],
  ['Prensa inclinada 45°', 'cuadriceps', 'gluteo', 'discos', 'prensa', 'prensa 45|leg press'],
  ['Prensa horizontal', 'cuadriceps', 'gluteo', 'maquina', 'prensa', 'prensa sentado|leg press horizontal'],
  ['Prensa unilateral', 'cuadriceps', 'gluteo', 'maquina', 'prensa', 'prensa a una pierna'],
  ['Prensa vertical', 'cuadriceps', 'gluteo', 'discos', 'prensa', ''],
  ['Extensión de cuádriceps unilateral', 'cuadriceps', '', 'maquina', 'extension', 'extensión a una pierna'],
  ['Extensión de cuádriceps en polea', 'cuadriceps', '', 'polea', 'extension', ''],
  ['Zancadas con barra', 'cuadriceps', 'gluteo', 'barra', 'zancada', ''],
  ['Zancadas en multipower', 'cuadriceps', 'gluteo', 'smith', 'zancada', 'zancada smith'],
  ['Zancadas caminando', 'cuadriceps', 'gluteo', 'manc', 'zancada', 'walking lunges|zancadas andando'],
  ['Zancada atrás', 'cuadriceps', 'gluteo', 'manc', 'zancada', 'reverse lunge|zancada inversa'],
  ['Subida al cajón', 'cuadriceps', 'gluteo', 'manc', 'zancada', 'step up|subida al banco'],
  ['Sentadilla búlgara en multipower', 'cuadriceps', 'gluteo', 'smith', 'bulgara', 'búlgara smith'],
  ['Sentadilla sissy', 'cuadriceps', '', 'corporal', 'sentadilla', 'sissy squat'],
  ['Aducción en máquina', 'cuadriceps', 'gluteo', 'maquina', 'aduccion', 'aductores|cierre de piernas|adductor'],
  ['Aducción en polea', 'cuadriceps', '', 'polea', 'abduccionPie', 'aductores en polea'],
  /* femoral */
  ['Curl femoral de pie', 'femoral', '', 'maquina', 'curlPie', 'curl femoral unilateral|femoral de pie'],
  ['Curl femoral en polea', 'femoral', '', 'polea', 'curlPie', 'curl femoral tobillera'],
  ['Peso muerto rumano con mancuernas', 'femoral', 'gluteo espalda', 'manc', 'rdl', 'rumano mancuernas'],
  ['Peso muerto rumano en multipower', 'femoral', 'gluteo', 'smith', 'rdl', 'rumano smith'],
  ['Peso muerto piernas rígidas', 'femoral', 'gluteo espalda', 'barra', 'rdl', 'stiff leg|piernas rectas'],
  ['Peso muerto a una pierna', 'femoral', 'gluteo', 'manc', 'rdl', 'single leg deadlift|rumano unilateral'],
  ['Peso muerto con kettlebell', 'femoral', 'gluteo', 'kb', 'rdl', ''],
  ['Pull through en polea', 'femoral', 'gluteo', 'polea', 'rdl', 'tirón entre piernas|cable pull through'],
  ['Curl nórdico', 'femoral', '', 'corporal', 'nordico', 'nordic curl|nórdicos'],
  /* glúteo */
  ['Hip thrust en máquina', 'gluteo', 'femoral', 'maquina', 'hipThrust', 'glute drive|máquina de glúteo|hip thrust máquina'],
  ['Hip thrust en multipower', 'gluteo', 'femoral', 'smith', 'hipThrust', 'hip thrust smith'],
  ['Hip thrust con mancuerna', 'gluteo', 'femoral', 'manc', 'hipThrust', ''],
  ['Puente de glúteo con barra', 'gluteo', 'femoral', 'barra', 'puente', ''],
  ['Puente de glúteo a una pierna', 'gluteo', 'femoral', 'corporal', 'puente', ''],
  ['Patada de glúteo en máquina', 'gluteo', 'femoral', 'maquina', 'patada', 'glute machine|kickback máquina|patada trasera máquina'],
  ['Patada de glúteo con banda', 'gluteo', '', 'banda', 'patada', 'patada con goma'],
  ['Abducción en polea', 'gluteo', '', 'polea', 'abduccionPie', 'abductor polea|patada lateral polea'],
  ['Abducción con banda', 'gluteo', '', 'banda', 'abduccionPie', 'abductores con goma|monster walk'],
  ['Abducción inclinado en máquina', 'gluteo', '', 'maquina', 'abduccion', 'abductor inclinado'],
  ['Peso muerto sumo', 'gluteo', 'femoral cuadriceps', 'barra', 'pesoMuerto', 'sumo deadlift'],
  ['Sentadilla sumo', 'gluteo', 'cuadriceps', 'kb', 'sentadillaF', 'sentadilla abierta|sumo squat'],
  ['Swing con kettlebell', 'gluteo', 'femoral espalda', 'kb', 'swing', 'kettlebell swing|swing'],
  ['Hiperextensión para glúteo', 'gluteo', 'femoral', 'corporal', 'hiper', 'hiperextensión 45 glúteo'],
  /* gemelo */
  ['Gemelo en prensa', 'gemelo', '', 'maquina', 'gemeloPrensa', 'gemelos en prensa|calf press'],
  ['Gemelo en multipower', 'gemelo', '', 'smith', 'gemelo', 'gemelo smith'],
  ['Gemelo con mancuerna a una pierna', 'gemelo', '', 'manc', 'gemelo', 'gemelo unilateral'],
  ['Gemelo en máquina de pie', 'gemelo', '', 'maquina', 'gemelo', 'elevación de talones máquina|calf raise'],
  ['Gemelo en hack', 'gemelo', '', 'maquina', 'gemelo', ''],
  ['Gemelo tipo burro', 'gemelo', '', 'maquina', 'gemelo', 'donkey calf'],
  /* abdominales */
  ['Crunch', 'abdominales', '', 'corporal', 'crunch', 'abdominales|encogimientos abdominales|crunch abdominal'],
  ['Crunch en máquina', 'abdominales', '', 'maquina', 'crunchMaq', 'abdominal máquina|crunch sentado'],
  ['Crunch inverso', 'abdominales', '', 'corporal', 'piernasSuelo', 'reverse crunch'],
  ['Crunch en polea de pie', 'abdominales', '', 'polea', 'crunchPolea', ''],
  ['Elevación de piernas tumbado', 'abdominales', '', 'corporal', 'piernasSuelo', 'elevaciones de piernas en el suelo'],
  ['Elevación de rodillas en paralelas', 'abdominales', '', 'corporal', 'rodillasParalelas', 'capitán|silla romana|rodillas al pecho'],
  ['Elevación de rodillas colgado', 'abdominales', '', 'corporal', 'piernasColgado', 'hanging knee raise'],
  ['Plancha lateral', 'abdominales', '', 'corporal', 'plancha', 'side plank'],
  ['Leñador en polea', 'abdominales', 'hombros', 'polea', 'lenador', 'woodchopper|rotación en polea|giro en polea'],
  ['Pallof press', 'abdominales', '', 'polea', 'aperturasP', 'antirrotación en polea'],
  ['Escaladores', 'abdominales', 'hombros', 'corporal', 'escaladores', 'mountain climbers'],
  ['Rotación de tronco en máquina', 'abdominales', '', 'maquina', 'crunchMaq', 'oblicuos máquina|torso rotation'],
  ['Russian twist', 'abdominales', '', 'disco', 'crunch', 'giros rusos'],
  /* antebrazo */
  ['Curl de muñeca inverso', 'antebrazo', '', 'barra', 'muneca', 'extensión de muñeca'],
  ['Curl inverso con barra', 'antebrazo', 'biceps', 'barra', 'curl', 'curl agarre prono|reverse curl'],
  ['Curl de muñeca en polea', 'antebrazo', '', 'polea', 'muneca', ''],
  ['Colgarse de la barra', 'antebrazo', 'espalda', 'corporal', 'piernasColgado', 'dead hang|agarre colgado'],
];
  const yaEsta = new Set(BIBLIO.map(x => norm(x.n)));
  for (const x of BIBLIO) IDEA_GRUPO[claveDe(x.n)] ??= x.g;
  for (const [n, g, otros, mat, pat, alias] of MAS) {
  if (yaEsta.has(norm(n))) continue; yaEsta.add(norm(n));
  const [pasos, error] = PASOS_PAT[pat] || PASOS_PAT.curl;
    IDEA_GRUPO[claveDe(n)] ??= g;
    BIBLIO.push({n, g, otros: otros ? otros.split(' ').filter(o => GRUPO[o]) : [], mat, pat, equipo: MAT[mat], pasos: PREP[mat] ? [PREP[mat], ...pasos] : pasos, error, alias: alias ? alias.split('|') : []});
  }
}
addEventListener('DOMContentLoaded', completarBiblio);
/* la ficha de un ejercicio por su nombre, aunque esté escrito distinto */
function fichaDe(nombre) {
  const k = norm(nombre);
  return BIBLIO.find(x => norm(x.n) === k || x.alias.some(a => norm(a) === k)) || BIBLIO.find(x => k.startsWith(norm(x.n)) || x.alias.some(a => k.startsWith(norm(a)))) || null;
}
/* filtros por tipo de material: lo que la gente ve en la sala */
const TIPOS_MAT = [['', 'Todo'], ['maq', 'Máquinas'], ['polea', 'Poleas'], ['manc', 'Mancuernas'], ['barra', 'Barra'], ['smith', 'Multipower'], ['corporal', 'Sin peso'], ['otros', 'Kettlebell y más']];
const deTipo = (x, t) => !t || (t === 'maq' ? x.mat === 'maquina' || x.mat === 'discos' : t === 'otros' ? ['kb', 'banda', 'disco'].includes(x.mat) : x.mat === t);
function filtrarBiblio(q, g, t) {
  q = norm(q || '');
  return BIBLIO.filter(x => (!g || x.g === g) && deTipo(x, t) && (!q || norm(`${x.n} ${x.alias.join(' ')} ${GRUPO[x.g]?.n} ${MAT[x.mat] || ''}`).includes(q)))
    .sort((a, b) => (catalogo().has(claveDe(b.n)) - catalogo().has(claveDe(a.n))) || a.n.localeCompare(b.n));
}
function filaBiblio(x) {
  const hecho = catalogo().get(claveDe(x.n));
  return `<button class="ej-f" data-accion="ver-ficha" data-n="${esc(x.n)}"><span class="ej-i">${figura({[x.g]: 3, ...Object.fromEntries(x.otros.map(o => [o, 1]))}, ladoDe(x.g), 'ej-fig')}</span><span class="ejf-t"><b>${esc(x.n)}</b><small>${esc(MAT[x.mat] || '')} · ${GRUPO[x.g]?.n}${hecho ? ` · <em>lo has hecho ${hecho.hist.length} ${hecho.hist.length === 1 ? 'vez' : 'veces'}</em>` : ''}</small></span>${ICON_RIGHT}</button>`;
}
const listaBiblio = l => l.length ? `<div class="ej-n num">${l.length} ${l.length === 1 ? 'ejercicio' : 'ejercicios'}</div>` + l.slice(0, 120).map(filaBiblio).join('') : '<div class="empty"><b>No lo encuentro</b>Prueba con otro nombre o quita algún filtro.</div>';
const chipsBiblio = (acc, g, t) => `<div class="ej-ch">${[['', 'Todos'], ...GRUPOS.map(x => [x.id, x.n])].map(([k, n]) => `<button data-accion="${acc}" data-g="${k}" aria-pressed="${g === k}">${n}</button>`).join('')}</div>
    <div class="ej-ch ej-mat">${TIPOS_MAT.map(([k, n]) => `<button data-accion="${acc}" data-t="${k}" aria-pressed="${t === k}">${n}</button>`).join('')}</div>`;
function vistaBiblio() {
  const g = state.biblioGrupo || '', t = state.biblioTipo || '';
  return `${barraVolver('volver-biblio', 'Biblioteca')}<h1 class="tit">Ejercicios</h1><p class="note" style="margin:6px 0 14px">${BIBLIO.length} ejercicios, con máquinas, poleas y peso libre. Toca uno para verlo en movimiento.</p>
    <form class="search" data-form="nada">${ICON_SEARCH}<input id="in-biblio" placeholder="Busca: contractora, jalón, prensa…" autocomplete="off" value="${esc(state.biblioBusca || '')}" aria-label="Buscar ejercicio"></form>
    ${chipsBiblio('biblio-grupo', g, t)}
    <div class="rows" id="biblio-l">${listaBiblio(filtrarBiblio(state.biblioBusca, g, t))}</div>`;
}
/* elegir ejercicio durante el entreno: por músculo y por máquina, viendo la figura */
function abrirElegir() {
  const ses = sesion();
  state.capa = {tipo: 'elegir', g: ses?.grupos?.length === 1 ? ses.grupos[0] : (ses?.grupos?.[0] || ''), t: '', q: ''}; pintarCapa();
}
function capaElegir(c) {
  return `<div class="pub bus elegir"><header class="bus-h"><form class="search" data-form="nada">${ICON_SEARCH}<input id="in-elegir" value="${esc(c.q || '')}" placeholder="Busca o elige abajo" autocomplete="off" aria-label="Buscar ejercicio"></form><button class="bus-x" data-accion="cerrar-capa">Cerrar</button></header>
    <h2 class="el-t">¿Qué máquina o ejercicio vas a hacer?</h2>
    ${chipsBiblio('elegir-f', c.g, c.t)}
    <div class="rows" id="elegir-l">${listaBiblio(filtrarBiblio(c.q, c.g, c.t))}</div></div>`;
}
function capaFicha(c) {
  const x = fichaDe(c.n); if (!x) return '';
  const m = {[x.g]: 3, ...Object.fromEntries(x.otros.map(o => [o, 1]))}, lado = ladoDe(x.g), ses = state.vista === 'entreno' ? sesion() : null;
  const enSes = ses && !ses.fin && ses.ejercicios.some(e => norm(e.nombre) === norm(x.n)), hecho = catalogo().get(claveDe(x.n)), mk = hecho && marcas(hecho.clave);
  return `<div class="hoja ficha">${c.volver ? `<button class="fi-v" data-accion="ficha-volver">${ICON_ATRAS}<span>Volver a la lista</span></button>` : ''}
    <div class="fi-h"><div><span class="label">${GRUPO[x.g].n} · ${esc(MAT[x.mat] || x.equipo || '')}</span><h2>${esc(x.n)}</h2>${x.alias.length ? `<small class="fi-al">También: ${esc(x.alias.slice(0, 3).join(', '))}</small>` : ''}</div>${figura(m, lado, 'fi-f')}</div>
    ${mk ? `<div class="fi-mk"><span>Tu récord</span><b class="num">${fmt(mk.max.peso)} kg × ${fmt(mk.max.reps)}</b></div>` : ''}
    <ol class="fi-p">${x.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <div class="fi-e"><b>Error típico</b><span>${esc(x.error)}</span></div>
    ${ses && !ses.fin && !enSes ? `<button class="apuntar" style="width:100%;margin-top:14px" data-accion="ficha-anadir" data-n="${esc(x.n)}">Añadir al entreno</button>` : ''}
    <button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cerrar</button></div>`;
}
