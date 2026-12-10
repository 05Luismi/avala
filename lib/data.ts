// Datos de ejemplo del prototipo. En el proyecto final vendrán de la API.

export type Question = {
  q: string
  options: string[]
  correct: number
  hint: string
}

export type Checkpoint = Question & { at: number }

export type Lesson = {
  id: string
  title: string
  seconds: number
  preview?: boolean
  slides: string[]
  checkpoints: Checkpoint[]
  resources?: string[]
}

export type ExamQuestion = Question & { lessonId: string }

export type Module = {
  id: string
  title: string
  lessons: Lesson[]
  exam: ExamQuestion[]
}

export type Level = "Básico" | "Intermedio" | "Avanzado"

export type Course = {
  slug: string
  title: string
  subtitle: string
  category: string
  level: Level
  price: number
  rating: number
  reviews: number
  students: number
  teacher: string
  hours: number
  updated: string
  badge?: "Más popular" | "Nuevo"
  hue: number
  learn: string[]
  description: string
  modules: Module[]
  opinions: { stars: number; text: string; author: string }[]
}

export const CATEGORIES = [
  "Desarrollo web",
  "Diseño",
  "Ofimática",
  "Idiomas",
  "Prevención de riesgos",
] as const

// Planes para empresas (precio por empleado y mes)
export const PLANS: { name: string; price: string; per: string; range: string; featured?: boolean; features: string[] }[] = [
  { name: "Equipo", price: "9 €", per: "por empleado y mes", range: "De 5 a 25 empleados", features: ["Catálogo completo", "Rutas con fecha límite", "Panel con tres estados", "Informe exportable"] },
  { name: "Pyme", price: "7 €", per: "por empleado y mes", range: "De 26 a 100 empleados", featured: true, features: ["Todo lo del plan Equipo", "Alta masiva por CSV", "Recordatorios", "Soporte por email en 24 h"] },
  { name: "Pyme+", price: "5 €", per: "por empleado y mes", range: "De 101 a 249 empleados", features: ["Todo lo del plan Pyme", "Varios responsables de RR.HH.", "Cursos propios (próximamente)", "Soporte telefónico"] },
]

export const PASS_MARK = 7 // sobre 10

// Helpers para escribir el contenido de forma compacta
function cp(at: number, q: string, options: string[], correct: number, hint: string): Checkpoint {
  return { at, q, options, correct, hint }
}

function lesson(
  id: string,
  title: string,
  seconds: number,
  slides: string[],
  checkpoints: Checkpoint[],
  extra: Partial<Lesson> = {}
): Lesson {
  return { id, title, seconds, slides, checkpoints, ...extra }
}

function ex(lessonId: string, q: string, options: string[], correct: number, hint: string): ExamQuestion {
  return { lessonId, q, options, correct, hint }
}

// El test de cada módulo repite las preguntas del vídeo y añade las suyas
function mod(id: string, title: string, lessons: Lesson[], extra: ExamQuestion[]): Module {
  const fromVideo: ExamQuestion[] = lessons.flatMap((l) =>
    l.checkpoints.map((c) => ({ q: c.q, options: c.options, correct: c.correct, hint: c.hint, lessonId: l.id }))
  )
  return { id, title, lessons, exam: [...fromVideo, ...extra] }
}

export const COURSES: Course[] = [
  {
    slug: "react-desde-cero",
    title: "React desde cero: crea tu primera aplicación web",
    subtitle:
      "Aprende componentes, estado y hooks construyendo un proyecto real.",
    category: "Desarrollo web",
    level: "Básico",
    price: 29.99,
    rating: 4.6,
    reviews: 1240,
    students: 5300,
    teacher: "Ana López",
    hours: 12,
    updated: "11/2026",
    badge: "Más popular",
    hue: 220,
    learn: [
      "Crear componentes y reutilizarlos",
      "Manejar el estado con hooks",
      "Conectar tu app con una API",
      "Publicar tu proyecto en internet",
    ],
    description:
      "Un curso práctico para dar el salto de HTML y JavaScript a React. Cada lección tiene preguntas dentro del vídeo para comprobar que lo estás entendiendo, y cada módulo termina con un test. Al aprobarlos todos obtienes un certificado con código QR verificable.",
    modules: [
      mod(
        "m1",
        "Introducción a React",
        [
          lesson(
            "que-es-react",
            "¿Qué es React?",
            80,
            [
              "React es una biblioteca de JavaScript para construir interfaces de usuario.",
              "La interfaz se divide en piezas independientes llamadas componentes.",
              "React actualiza solo lo que cambia en la página, no la página entera.",
              "Lo mantiene Meta y lo usa una comunidad enorme de empresas.",
            ],
            [
              cp(
                45,
                "¿Cómo se llaman las piezas en las que React divide la interfaz?",
                ["Plantillas", "Componentes", "Módulos CSS"],
                1,
                "Vuelve al segundo punto: cada pieza independiente de la interfaz tiene un nombre concreto."
              ),
            ],
            { preview: true, resources: ["Guía de instalación (PDF)"] }
          ),
          lesson(
            "primer-componente",
            "Tu primer componente",
            90,
            [
              "Un componente es una función que devuelve JSX.",
              "JSX parece HTML, pero se escribe dentro de JavaScript.",
              "El nombre de un componente siempre empieza por mayúscula.",
              "Se usa como una etiqueta: <Saludo />.",
            ],
            [
              cp(
                50,
                "¿Qué devuelve un componente de React?",
                ["Una cadena de CSS", "JSX", "Un archivo HTML"],
                1,
                "Un componente es una función. Fíjate en qué devuelve según la primera idea de la lección."
              ),
            ]
          ),
        ],
        [
          ex(
            "primer-componente",
            "¿Cómo debe empezar el nombre de un componente?",
            ["Con minúscula", "Con mayúscula", "Con un guion bajo"],
            1,
            "React distingue componentes de etiquetas HTML por la primera letra."
          ),
          ex(
            "que-es-react",
            "¿Qué hace React cuando cambian los datos?",
            [
              "Recarga la página entera",
              "Actualiza solo lo que ha cambiado",
              "No actualiza nada hasta que el usuario recarga",
            ],
            1,
            "Repasa la tercera idea de «¿Qué es React?»."
          ),
        ]
      ),
      mod(
        "m2",
        "Props y estado",
        [
          lesson(
            "props",
            "Props: pasar datos a un componente",
            85,
            [
              "Las props son los datos que un componente recibe de su padre.",
              "Se pasan como atributos: <Tarjeta titulo=\"Hola\" />.",
              "Un componente no debe modificar sus props: son de solo lectura.",
            ],
            [
              cp(
                55,
                "¿Puede un componente modificar sus propias props?",
                ["Sí, cuando quiera", "No, son de solo lectura", "Solo dentro de useEffect"],
                1,
                "Las props vienen del componente padre. Revisa la última idea."
              ),
            ]
          ),
          lesson(
            "estado",
            "Estado: datos que cambian",
            90,
            [
              "El estado son datos internos del componente que pueden cambiar.",
              "Cuando el estado cambia, React vuelve a pintar el componente.",
              "Para tener estado en un componente de función se usa un hook.",
            ],
            [
              cp(
                50,
                "¿Qué ocurre cuando cambia el estado de un componente?",
                ["Nada", "React lo vuelve a pintar", "Se borra el componente"],
                1,
                "Piensa en para qué sirve el estado: que la interfaz refleje los cambios."
              ),
            ]
          ),
        ],
        [
          ex(
            "props",
            "¿Cómo se pasan las props a un componente?",
            ["Como atributos en la etiqueta", "Con una variable global", "Con un archivo CSS"],
            0,
            "Se escriben igual que los atributos de HTML."
          ),
          ex(
            "estado",
            "¿Qué diferencia hay entre props y estado?",
            [
              "Ninguna",
              "Las props vienen de fuera; el estado es interno y puede cambiar",
              "El estado viene del padre y las props son internas",
            ],
            1,
            "Compara las dos lecciones del módulo."
          ),
        ]
      ),
      mod(
        "m3",
        "Hooks",
        [
          lesson(
            "usestate-eventos",
            "useState y eventos",
            100,
            [
              "useState devuelve el valor actual y una función para cambiarlo.",
              "const [contador, setContador] = useState(0)",
              "Los eventos se escriben en camelCase: onClick, onChange.",
              "Al pulsar un botón, llamamos a setContador y React repinta.",
            ],
            [
              cp(
                40,
                "¿Qué hook usarías para guardar un valor que cambia al pulsar un botón?",
                ["useEffect", "useState", "useRef"],
                1,
                "Es el hook del que trata esta lección: guarda un valor y te da una función para cambiarlo."
              ),
              cp(
                80,
                "¿Cómo se escribe el evento de clic en React?",
                ["onclick", "onClick", "on-click"],
                1,
                "Los eventos en React usan camelCase."
              ),
            ]
          ),
          lesson(
            "useeffect",
            "useEffect",
            95,
            [
              "useEffect ejecuta código después de pintar el componente.",
              "Sin array de dependencias, se ejecuta después de cada renderizado.",
              "Con [] se ejecuta solo una vez, al montar el componente.",
              "Puede devolver una función de limpieza que se ejecuta al desmontar.",
            ],
            [
              cp(
                55,
                "¿Cuándo se ejecuta un useEffect sin array de dependencias?",
                [
                  "Solo la primera vez",
                  "Después de cada renderizado",
                  "Solo al desmontar el componente",
                ],
                1,
                "Revisa la segunda idea de la lección."
              ),
            ]
          ),
        ],
        [
          ex(
            "useeffect",
            "¿Para qué sirve la función que devuelve un useEffect?",
            [
              "Para limpiar (por ejemplo, cancelar un temporizador)",
              "Para cambiar el estado",
              "Para pasar props",
            ],
            0,
            "Se llama función de limpieza."
          ),
          ex(
            "useeffect",
            "¿Qué indica un array de dependencias vacío []?",
            [
              "Que el efecto se ejecuta en cada renderizado",
              "Que el efecto se ejecuta una vez, al montar",
              "Que el efecto nunca se ejecuta",
            ],
            1,
            "Repasa la tercera idea de useEffect."
          ),
        ]
      ),
    ],
    opinions: [
      { stars: 5, text: "Explica muy claro y el proyecto final ayuda mucho.", author: "Pablo" },
      {
        stars: 4,
        text: "Las preguntas dentro del vídeo obligan a prestar atención.",
        author: "Irene",
      },
    ],
  },
  {
    slug: "javascript-moderno",
    title: "JavaScript moderno",
    subtitle: "Variables, funciones y asincronía con la sintaxis actual de JavaScript.",
    category: "Desarrollo web",
    level: "Básico",
    price: 19.99,
    rating: 4.7,
    reviews: 860,
    students: 3900,
    teacher: "Carlos Ruiz",
    hours: 9,
    updated: "10/2026",
    hue: 45,
    learn: [
      "Usar let, const y funciones flecha",
      "Trabajar con arrays y objetos",
      "Entender las promesas",
      "Escribir código asíncrono con async/await",
    ],
    description:
      "Pon al día tu JavaScript. Ideal antes de empezar con React o cualquier framework.",
    modules: [
      mod(
        "m1",
        "Variables y funciones",
        [
          lesson(
            "let-const",
            "let y const",
            75,
            [
              "const declara una variable que no se puede reasignar.",
              "let declara una variable que sí se puede reasignar.",
              "Evita var: tiene un alcance confuso.",
            ],
            [
              cp(
                40,
                "¿Qué palabra usarías para un valor que no vas a reasignar?",
                ["var", "let", "const"],
                2,
                "Es la primera idea de la lección."
              ),
            ],
            { preview: true }
          ),
          lesson(
            "funciones-flecha",
            "Funciones flecha",
            80,
            [
              "Una función flecha es una forma corta de escribir funciones.",
              "const doble = (n) => n * 2",
              "Si solo hay una expresión, el return es implícito.",
            ],
            [
              cp(
                50,
                "¿Qué devuelve doble(4) si const doble = (n) => n * 2?",
                ["4", "8", "undefined"],
                1,
                "El return es implícito: devuelve n * 2."
              ),
            ]
          ),
        ],
        [
          ex("let-const", "¿Por qué se recomienda evitar var?", ["Es más lenta", "Tiene un alcance confuso", "Ya no funciona"], 1, "Repasa la última idea de «let y const»."),
          ex("funciones-flecha", "¿Cuándo es implícito el return en una función flecha?", ["Siempre", "Cuando solo hay una expresión", "Nunca"], 1, "Revisa la tercera idea de funciones flecha."),
        ]
      ),
      mod(
        "m2",
        "Asincronía",
        [
          lesson(
            "promesas",
            "Promesas",
            85,
            [
              "Una promesa representa un valor que llegará en el futuro.",
              "Puede cumplirse (resolve) o fallar (reject).",
              "Con .then() recoges el resultado y con .catch() el error.",
            ],
            [
              cp(
                55,
                "¿Con qué método recoges el error de una promesa?",
                [".then()", ".catch()", ".finally()"],
                1,
                "Repasa la última idea."
              ),
            ]
          ),
          lesson(
            "async-await",
            "async / await",
            85,
            [
              "async marca una función que devuelve una promesa.",
              "await espera a que la promesa se resuelva.",
              "Los errores se capturan con try / catch.",
            ],
            [
              cp(
                50,
                "¿Dónde puedes usar await?",
                ["En cualquier sitio", "Dentro de una función async", "Solo en el HTML"],
                1,
                "await va unido a otra palabra clave de la lección."
              ),
            ]
          ),
        ],
        [
          ex("async-await", "¿Cómo se capturan los errores con async/await?", ["Con try / catch", "Con if / else", "No se pueden capturar"], 0, "Revisa la última idea de async / await."),
          ex("promesas", "¿Qué representa una promesa?", ["Un valor que llegará en el futuro", "Un bucle", "Un tipo de variable constante"], 0, "Es la primera idea de la lección de promesas."),
        ]
      ),
    ],
    opinions: [
      { stars: 5, text: "Por fin entiendo async/await.", author: "Marcos" },
      { stars: 4, text: "Corto y al grano.", author: "Lucía" },
    ],
  },
  {
    slug: "excel-para-la-empresa",
    title: "Excel para la empresa",
    subtitle: "Fórmulas, búsquedas y tablas dinámicas para el día a día en la oficina.",
    category: "Ofimática",
    level: "Intermedio",
    price: 14.99,
    rating: 4.4,
    reviews: 2010,
    students: 8700,
    teacher: "Marta Gil",
    hours: 6,
    updated: "09/2026",
    hue: 140,
    learn: [
      "Usar referencias relativas y absolutas",
      "Buscar datos con BUSCARX",
      "Resumir datos con tablas dinámicas",
      "Preparar informes claros",
    ],
    description: "Excel práctico para trabajar con datos de clientes, ventas y personal.",
    modules: [
      mod(
        "m1",
        "Fórmulas básicas",
        [
          lesson(
            "referencias",
            "Referencias relativas y absolutas",
            80,
            [
              "Una referencia relativa (A1) cambia al copiar la fórmula.",
              "Una referencia absoluta ($A$1) se mantiene fija.",
              "Pulsa F4 para alternar entre los tipos de referencia.",
            ],
            [cp(45, "¿Qué referencia se mantiene fija al copiar una fórmula?", ["A1", "$A$1", "A$"], 1, "La que lleva el símbolo $ delante de la columna y de la fila.")],
            { preview: true }
          ),
          lesson(
            "buscarx",
            "BUSCARX",
            85,
            [
              "BUSCARX busca un valor en una columna y devuelve otro de la misma fila.",
              "Sustituye a BUSCARV y no necesita que la columna esté a la izquierda.",
              "Puedes indicar qué mostrar si no encuentra nada.",
            ],
            [cp(50, "¿Qué función sustituye a BUSCARV?", ["SUMAR.SI", "BUSCARX", "CONTAR"], 1, "Es la función de esta lección.")]
          ),
        ],
        [
          ex("referencias", "¿Qué tecla alterna entre tipos de referencia?", ["F2", "F4", "F9"], 1, "Revisa la última idea de referencias."),
          ex("buscarx", "¿Necesita BUSCARX que la columna de búsqueda esté a la izquierda?", ["Sí", "No"], 1, "Es una de sus ventajas frente a BUSCARV."),
        ]
      ),
      mod(
        "m2",
        "Tablas dinámicas",
        [
          lesson(
            "tablas-dinamicas",
            "Crear una tabla dinámica",
            90,
            [
              "Una tabla dinámica resume muchos datos sin escribir fórmulas.",
              "Arrastra campos a Filas, Columnas y Valores.",
              "Si cambian los datos de origen, pulsa Actualizar.",
            ],
            [cp(55, "¿Qué hay que hacer si cambian los datos de origen?", ["Crear otra tabla", "Pulsar Actualizar", "Nada"], 1, "Revisa la última idea.")]
          ),
        ],
        [
          ex("tablas-dinamicas", "¿Para qué sirve una tabla dinámica?", ["Para dibujar gráficos 3D", "Para resumir muchos datos sin fórmulas", "Para proteger la hoja"], 1, "Es la primera idea de la lección."),
          ex("tablas-dinamicas", "¿Dónde arrastras un campo para sumarlo?", ["Filas", "Valores", "Filtros"], 1, "Las sumas y recuentos van en una zona concreta."),
        ]
      ),
    ],
    opinions: [{ stars: 4, text: "Me ha ahorrado horas cada semana.", author: "Raquel" }],
  },
  {
    slug: "diseno-ui-figma",
    title: "Diseño UI con Figma",
    subtitle: "Diseña interfaces limpias con frames, componentes y auto layout.",
    category: "Diseño",
    level: "Básico",
    price: 24.99,
    rating: 4.5,
    reviews: 530,
    students: 2100,
    teacher: "Laura Pons",
    hours: 8,
    updated: "10/2026",
    hue: 300,
    learn: [
      "Moverte por la interfaz de Figma",
      "Crear componentes reutilizables",
      "Usar auto layout",
      "Preparar un prototipo clicable",
    ],
    description: "Desde cero hasta tu primer prototipo clicable en Figma.",
    modules: [
      mod(
        "m1",
        "Interfaz y frames",
        [
          lesson(
            "frames",
            "Frames y capas",
            75,
            [
              "Un frame es un contenedor, como una pantalla o una tarjeta.",
              "Las capas se ordenan en el panel de la izquierda.",
              "Pulsa F para crear un frame.",
            ],
            [cp(45, "¿Qué tecla crea un frame?", ["R", "F", "T"], 1, "Revisa la última idea.")],
            { preview: true }
          ),
        ],
        [
          ex("frames", "¿Dónde se ordenan las capas?", ["Panel de la izquierda", "Panel de la derecha", "Barra de arriba"], 0, "Repasa la segunda idea."),
          ex("frames", "¿Qué es un frame?", ["Un color", "Un contenedor", "Una fuente"], 1, "Es la primera idea de la lección."),
        ]
      ),
      mod(
        "m2",
        "Componentes y auto layout",
        [
          lesson(
            "componentes",
            "Componentes",
            80,
            [
              "Un componente es un elemento reutilizable, como un botón.",
              "Las instancias heredan los cambios del componente principal.",
              "Las variantes agrupan estados: normal, hover, desactivado.",
            ],
            [cp(50, "¿Qué heredan las instancias de un componente?", ["Nada", "Los cambios del componente principal", "Solo el color"], 1, "Repasa la segunda idea.")]
          ),
        ],
        [
          ex("componentes", "¿Para qué sirven las variantes?", ["Para agrupar estados de un componente", "Para exportar a PDF", "Para cambiar de página"], 0, "Revisa la última idea de componentes."),
          ex("componentes", "¿Cuál es un buen ejemplo de componente?", ["Un botón", "Una página entera", "Una foto suelta"], 0, "Piensa en algo que se repite en muchas pantallas."),
        ]
      ),
    ],
    opinions: [{ stars: 5, text: "Muy visual y fácil de seguir.", author: "Andrea" }],
  },
  {
    slug: "prevencion-riesgos-laborales",
    title: "Prevención de riesgos laborales",
    subtitle: "Formación básica obligatoria en prevención para toda la plantilla (Ley 31/1995, art. 19).",
    category: "Prevención de riesgos",
    level: "Básico",
    price: 0,
    rating: 4.3,
    reviews: 3100,
    students: 15400,
    teacher: "Equipo PRL",
    hours: 2,
    updated: "11/2026",
    hue: 25,
    learn: [
      "Identificar los riesgos de tu puesto",
      "Usar correctamente los EPI",
      "Saber cómo actuar en una evacuación",
      "Aplicar primeros auxilios básicos (PAS)",
    ],
    description:
      "Curso de prevención pensado para pymes. Al aprobar los tests se genera un certificado con QR que la empresa puede presentar en una auditoría.",
    modules: [
      mod(
        "m1",
        "Riesgos en el puesto de trabajo",
        [
          lesson(
            "identificar-riesgos",
            "Identificar riesgos",
            80,
            [
              "Un riesgo es la posibilidad de sufrir un daño en el trabajo.",
              "Los más comunes: caídas, golpes, cargas y posturas forzadas.",
              "Si detectas un riesgo, comunícalo a tu responsable.",
            ],
            [cp(50, "¿Qué debes hacer si detectas un riesgo en tu puesto?", ["Ignorarlo", "Comunicarlo a tu responsable", "Arreglarlo tú solo siempre"], 1, "Revisa la última idea.")],
            { preview: true }
          ),
          lesson(
            "epi",
            "Equipos de protección individual (EPI)",
            80,
            [
              "Los EPI te protegen de los riesgos que no se pueden evitar de otra forma.",
              "La empresa los entrega gratis y tú debes usarlos bien.",
              "Ejemplos: casco, guantes, gafas, calzado de seguridad.",
            ],
            [cp(50, "¿Quién paga los EPI?", ["El trabajador", "La empresa", "Se reparte a medias"], 1, "Repasa la segunda idea.")]
          ),
        ],
        [
          ex("identificar-riesgos", "¿Cuál es un riesgo común en almacenes?", ["Manipular cargas", "Usar el móvil en casa", "Leer un libro"], 0, "Repasa la segunda idea de «Identificar riesgos»."),
          ex("epi", "¿Cuál de estos es un EPI?", ["Calzado de seguridad", "Una silla", "Un ordenador"], 0, "Revisa la última idea sobre EPI."),
        ]
      ),
      mod(
        "m2",
        "Emergencias",
        [
          lesson(
            "evacuacion",
            "Plan de evacuación",
            75,
            [
              "Conoce las salidas de emergencia y el punto de reunión.",
              "En una evacuación no uses el ascensor.",
              "Sigue las indicaciones del equipo de emergencia.",
            ],
            [cp(45, "¿Puedes usar el ascensor en una evacuación?", ["Sí", "No"], 1, "Repasa la segunda idea.")]
          ),
          lesson(
            "primeros-auxilios",
            "Primeros auxilios: PAS",
            80,
            [
              "PAS significa Proteger, Avisar y Socorrer.",
              "Primero asegura la zona, luego llama al 112 y después ayuda.",
              "No muevas a un herido salvo que haya peligro inmediato.",
            ],
            [cp(50, "¿Qué significa la A de PAS?", ["Atender", "Avisar", "Apartar"], 1, "Es la primera idea de la lección.")]
          ),
        ],
        [
          ex("primeros-auxilios", "¿A qué número llamas en una emergencia?", ["091", "112", "010"], 1, "Revisa la segunda idea de PAS."),
          ex("evacuacion", "¿A dónde vas al evacuar?", ["Al punto de reunión", "A tu coche", "A tu puesto"], 0, "Es la primera idea de evacuación."),
        ]
      ),
    ],
    opinions: [{ stars: 4, text: "Corto y claro. Lo hicimos toda la oficina.", author: "Jorge" }],
  },
  {
    slug: "sql-para-analistas",
    title: "SQL para analistas",
    subtitle: "Consulta bases de datos y saca conclusiones con SELECT, JOIN y agregaciones.",
    category: "Desarrollo web",
    level: "Intermedio",
    price: 34.99,
    rating: 4.8,
    reviews: 410,
    students: 1300,
    teacher: "Jordi Mas",
    hours: 10,
    updated: "11/2026",
    badge: "Nuevo",
    hue: 190,
    learn: [
      "Escribir consultas SELECT con filtros",
      "Unir tablas con JOIN",
      "Agrupar con GROUP BY",
      "Preparar consultas para informes",
    ],
    description: "SQL práctico para quien trabaja con datos y quiere dejar de depender de otros.",
    modules: [
      mod(
        "m1",
        "SELECT y filtros",
        [
          lesson(
            "select",
            "SELECT y WHERE",
            80,
            [
              "SELECT elige las columnas que quieres ver.",
              "FROM indica la tabla.",
              "WHERE filtra las filas que cumplen una condición.",
            ],
            [cp(50, "¿Qué cláusula filtra filas?", ["ORDER BY", "WHERE", "FROM"], 1, "Revisa la última idea.")],
            { preview: true }
          ),
        ],
        [
          ex("select", "¿Qué indica FROM?", ["Las columnas", "La tabla", "El orden"], 1, "Repasa la segunda idea."),
          ex("select", "¿Cómo seleccionas todas las columnas?", ["SELECT *", "SELECT ALL()", "SELECT columnas"], 0, "Es el atajo más común de SQL."),
        ]
      ),
      mod(
        "m2",
        "JOIN y agregaciones",
        [
          lesson(
            "join",
            "JOIN",
            85,
            [
              "JOIN combina filas de dos tablas relacionadas.",
              "INNER JOIN devuelve solo las filas que coinciden en ambas.",
              "LEFT JOIN devuelve todas las de la izquierda, coincidan o no.",
            ],
            [cp(55, "¿Qué JOIN devuelve todas las filas de la tabla izquierda?", ["INNER JOIN", "LEFT JOIN", "CROSS JOIN"], 1, "Revisa la última idea.")]
          ),
        ],
        [
          ex("join", "¿Qué devuelve INNER JOIN?", ["Solo las filas que coinciden", "Todas las filas", "Ninguna fila"], 0, "Repasa la segunda idea."),
          ex("join", "¿Qué cláusula agrupa filas para contar o sumar?", ["GROUP BY", "WHERE", "LIMIT"], 0, "Se usa con COUNT o SUM."),
        ]
      ),
    ],
    opinions: [{ stars: 5, text: "El mejor curso de SQL que he hecho.", author: "Nuria" }],
  },
  {
    slug: "python-desde-cero",
    title: "Python desde cero",
    subtitle: "El lenguaje más fácil para empezar a programar y automatizar tareas.",
    category: "Desarrollo web",
    level: "Básico",
    price: 19.99,
    rating: 4.6,
    reviews: 1980,
    students: 7200,
    teacher: "Sergio Vidal",
    hours: 11,
    updated: "08/2026",
    hue: 260,
    learn: ["Variables y tipos", "Listas y bucles", "Funciones", "Leer y escribir archivos"],
    description: "Aprende a programar con Python paso a paso.",
    modules: [
      mod(
        "m1",
        "Primeros pasos",
        [
          lesson(
            "print",
            "Hola, Python",
            70,
            ["print() muestra texto por pantalla.", "Las variables no necesitan declarar tipo.", "Los comentarios empiezan por #."],
            [cp(40, "¿Con qué empieza un comentario en Python?", ["//", "#", "--"], 1, "Revisa la última idea.")],
            { preview: true }
          ),
        ],
        [
          ex("print", "¿Qué función muestra texto por pantalla?", ["echo()", "print()", "write()"], 1, "Es la primera idea."),
          ex("print", "¿Hay que declarar el tipo de una variable?", ["Sí", "No"], 1, "Repasa la segunda idea."),
        ]
      ),
      mod(
        "m2",
        "Listas y bucles",
        [
          lesson(
            "listas",
            "Listas y for",
            80,
            ["Una lista guarda varios valores: [1, 2, 3].", "for recorre los elementos uno a uno.", "len() devuelve cuántos elementos hay."],
            [cp(50, "¿Qué función devuelve el número de elementos?", ["count()", "len()", "size()"], 1, "Revisa la última idea.")]
          ),
        ],
        [
          ex("listas", "¿Cómo se escribe una lista?", ["[1, 2, 3]", "{1, 2, 3}", "<1, 2, 3>"], 0, "Repasa la primera idea."),
          ex("listas", "¿Qué hace for?", ["Recorre elementos", "Borra la lista", "Ordena la lista"], 0, "Revisa la segunda idea."),
        ]
      ),
    ],
    opinions: [{ stars: 5, text: "Ideal para empezar.", author: "Óscar" }],
  },
  {
    slug: "ingles-profesional",
    title: "Inglés profesional para la oficina",
    subtitle: "Emails, reuniones y llamadas en inglés con confianza (nivel B1-B2).",
    category: "Idiomas",
    level: "Avanzado",
    price: 59.99,
    rating: 4.5,
    reviews: 690,
    students: 2600,
    teacher: "Kate Morgan",
    hours: 14,
    updated: "10/2026",
    hue: 0,
    learn: ["Escribir emails formales", "Participar en reuniones", "Hacer llamadas", "Presentar resultados"],
    description: "Inglés útil para el trabajo, sin gramática de relleno.",
    modules: [
      mod(
        "m1",
        "Emails",
        [
          lesson(
            "emails",
            "Emails formales",
            75,
            ["Empieza con «Dear Mr./Ms. + apellido».", "Cierra con «Kind regards».", "Ve al grano en la primera frase."],
            [cp(45, "¿Cuál es un cierre formal adecuado?", ["See ya", "Kind regards", "Cheers mate"], 1, "Revisa la segunda idea.")],
            { preview: true }
          ),
        ],
        [
          ex("emails", "¿Cómo empiezas un email formal?", ["Hey!", "Dear Ms. Smith", "Yo"], 1, "Repasa la primera idea."),
          ex("emails", "¿Dónde va el motivo del email?", ["Al final", "En la primera frase", "En la firma"], 1, "Revisa la última idea."),
        ]
      ),
      mod(
        "m2",
        "Reuniones",
        [
          lesson(
            "reuniones",
            "Participar en una reunión",
            80,
            ["«Could you clarify…?» para pedir aclaraciones.", "«I'd like to add…» para intervenir.", "«Let's wrap up» para cerrar."],
            [cp(50, "¿Qué frase usas para pedir una aclaración?", ["Let's wrap up", "Could you clarify…?", "I'd like to add…"], 1, "Revisa la primera idea.")]
          ),
        ],
        [
          ex("reuniones", "¿Qué significa «Let's wrap up»?", ["Empecemos", "Terminemos", "Hagamos una pausa"], 1, "Revisa la última idea."),
          ex("reuniones", "¿Qué frase usas para intervenir?", ["I'd like to add…", "Kind regards", "See ya"], 0, "Repasa la segunda idea."),
        ]
      ),
    ],
    opinions: [{ stars: 4, text: "Muy práctico para las reuniones con clientes.", author: "Elena" }],
  },
]

export function getCourse(slug: string) {
  return COURSES.find((c) => c.slug === slug)
}

export function findLesson(course: Course, lessonId: string) {
  for (const m of course.modules) {
    const l = m.lessons.find((x) => x.id === lessonId)
    if (l) return { module: m, lesson: l }
  }
  return null
}

export function totalLessons(course: Course) {
  return course.modules.reduce((n, m) => n + m.lessons.length, 0)
}

export function formatPrice(price: number) {
  if (price === 0) return "Gratis"
  return price.toLocaleString("es-ES", { style: "currency", currency: "EUR" })
}

export function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}
