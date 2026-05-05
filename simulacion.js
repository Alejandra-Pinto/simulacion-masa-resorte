// Variables globales para las masas
let bandera, masa1, masa2, constanteElasticidad,C, anguloCorregido, tipoAmortiguamiento,
 coeficienteFriccion,constanteAmortiguamiento, fuerzaExterna,frecuenciaExterna, x0, v0, tipoMov, chartInstance, tiempoMax;
 let r,omega,s1,c1,s2,c2,resonancia,wo,delta,amplitud,denominator,omega0, A;

// Función para inicializar y dibujar las masas desde el inicio (sin movimiento)
function init() {
    let simulacionResorte = document.getElementById("simulacionResorte");
    let ctx = simulacionResorte.getContext("2d");
    draw(ctx, 0); // Dibujar con posición inicial 0 (en reposo)
}

// Función para la integración numérica (Euler simple)
function simulate(masa1, masa2, constanteElasticidad, coeficienteFriccion, constanteAmortiguamiento, fuerzaExterna, frecuenciaExterna, x0, v0, tipoMov) {
    let dt = 0.05; // Paso de tiempo
    let t = 0;
    let m = masa1 + masa2; // Masa total
    let zeta = constanteAmortiguamiento / (2 * Math.sqrt(constanteElasticidad * m)); // Coeficiente de amortiguamiento
    let omegaD = omega0 * Math.sqrt(1 - zeta * zeta); // Frecuencia amortiguada
    let phi = anguloCorregido; // Ángulo de fase inicial

    let simulacionResorte = document.getElementById("simulacionResorte");
    let ctx = simulacionResorte.getContext("2d");

    // Función para calcular la posición con la ecuación dependiendo del tipo de movimiento
    function posicion(t) {
        if (tipoMov === "1") { // Movimiento simple
            return amplitud * Math.cos(omega0 * t + phi);
        } else if (tipoMov === "2") { // Movimiento amortiguado
            if(tipoAmortiguamiento==='1'){
                    console.log('ecuacion'+C*Math.exp(-r*t)*Math.cos(omega*t+phi));
                    return C*Math.exp(-r*t)*Math.cos(omega*t+phi);
            }else if(tipoAmortiguamiento==='2'){
                console.log('ecuacion'+(c1+c2*t)*Math.exp(-r*t));
                return (c1+c2*t)*Math.exp(-r*t);
            }else{
                console.log('ecuacion'+(c1*Math.exp(s1*t))+(c2*Math.exp(s2*t)));
                return (c1*Math.exp(s1*t))+(c2*Math.exp(s2*t));
            }
        } else if (tipoMov === "3") { // Movimiento forzado sin amortiguar
            
            if(resonancia===true){
                //dt=0.001;
                console.log('ecuacion forzado solo '+ C*t*Math.sin(wo*t));
                return C*t*Math.sin(wo*t);
            }else{
                console.log('ecuacion forzado solo '+ C*Math.cos(frecuenciaExterna*t-delta));
                return C*Math.cos(frecuenciaExterna*t-delta);
            }
        } else if (tipoMov === "4") { // Movimiento forzado amortiguado
            return amplitud*Math.cos(frecuenciaExterna*t-delta);
        }
    }


    // Función para dibujar una flecha que represente la fuerza
    function drawArrow(ctx, startX, startY, length) {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + length, startY);
        ctx.stroke();
    
        ctx.beginPath();
        ctx.moveTo(startX + length, startY);
        ctx.lineTo(startX + length - 10, startY - 5);
        ctx.moveTo(startX + length, startY);
        ctx.lineTo(startX + length - 10, startY + 5);
        ctx.stroke();
    }

    // Función para dibujar las dos masas en el canvas
    function draw(ctx, x) {
        ctx.clearRect(0, 0, simulacionResorte.width, simulacionResorte.height);

        let xBase = simulacionResorte.width / 2 + x * 50;
        if (xBase < 50) xBase = 50;
        if (xBase > simulacionResorte.width - 50) xBase = simulacionResorte.width - 50;

        let size1 = 60;
        let size2 = 40;
        let y1 = simulacionResorte.height - size1;
        let y2 = y1 - size2;

        ctx.fillStyle = "blue";
        ctx.fillRect(xBase - size1 / 2, y1, size1, size1);

        ctx.fillStyle = "red";
        ctx.fillRect(xBase - size2 / 2, y2, size2, size2);

        ctx.beginPath();
        ctx.moveTo(0, simulacionResorte.height - size1 / 2);
        ctx.lineTo(xBase - size1 / 2, simulacionResorte.height - size1 / 2);
        ctx.stroke();

        // Dibuja el suelo gris si es un movimiento amortiguado o forzado amortiguado
        if (tipoMov === "2" || tipoMov === "4") {
            ctx.fillStyle = "gray";
            ctx.fillRect(0, simulacionResorte.height - 10, simulacionResorte.width, 10); // Línea de suelo
        }

        // Dibuja la flecha de la fuerza si es un movimiento forzado o forzado amortiguado
        if (tipoMov === "3" || tipoMov === "4") {
            drawArrow(ctx, xBase + size1 / 2 + 10, y1 + size1 / 2, 50);
        }
    }

    function step() {
        let x = posicion(t);

        draw(ctx, x);

        t += dt;

        requestAnimationFrame(step);
    }

    step(); 
}

function graficarTodasLasEcuacionesMAS(amplitud, omega0, anguloCorregido) {
    let ctx = document.getElementById("graficosMovimiento").getContext("2d");
    let tiempos = [];
    let posiciones = [];
    let velocidades = [];
    let aceleraciones = [];
    let dt = 0.01;
    //tiempoMax = 10;

    // Calcula los valores de posición, velocidad y aceleración en función del tiempo
    for (let t = 0; t <= tiempoMax; t += dt) {
        tiempos.push(parseFloat(t.toFixed(2)));
        let x = amplitud * Math.cos(omega0 * t + anguloCorregido); // Posición
        let v = -amplitud * omega0 * Math.sin(omega0 * t + anguloCorregido); // Velocidad
        let a = -amplitud * omega0 * omega0 * Math.cos(omega0 * t + anguloCorregido); // Aceleración
        posiciones.push(x);
        velocidades.push(v);
        aceleraciones.push(a);
    }

    // Destruir el gráfico previo si existe
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Crea el gráfico con los tres datasets
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: tiempos,
            datasets: [
                {
                    label: 'Posición x(t)',
                    data: posiciones,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Velocidad v(t)',
                    data: velocidades,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Aceleración a(t)',
                    data: aceleraciones,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            scales: {
                x: { 
                    title: { display: true, text: 'Tiempo (t)' }
                },    
                y: { title: { display: true, text: 'Valor' } }
            }
        }
    });
}
function graficarTodasLasEcuacionesForzadoAmortiguado(amplitud,frecuenciaExterna,delta) {
    const ctx = document.getElementById("graficosMovimiento").getContext("2d");
    let tiempos = [];
    let posiciones = [];
    let velocidades = [];
    let aceleraciones = [];
    let dt = 0.01;
    //tiempoMax = 7;

    
    // Para esta función usaremos la solución analítica del movimiento amortiguado forzado.
    // Ecuación de posición x(t) = A * cos(ω_externa * t - δ) * exp(-γt)
    for (let t = 0; t <= tiempoMax; t += dt) {
        tiempos.push(parseFloat(t.toFixed(2)));

        // Posición x(t)
        let x = amplitud * Math.cos(frecuenciaExterna * t - delta);
        
        // Velocidad v(t) = derivada de la posición
        let v = -amplitud * frecuenciaExterna * Math.sin(frecuenciaExterna * t - delta);
        
        // Aceleración a(t) = derivada de la velocidad
        let a =  -amplitud * frecuenciaExterna*frecuenciaExterna * Math.cos(frecuenciaExterna * t - delta);;
        
        posiciones.push(x);
        velocidades.push(v);
        aceleraciones.push(a);
    }

    // Destruir el gráfico previo si existe
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Crea el gráfico con los tres datasets
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: tiempos,
            datasets: [
                {
                    label: 'Posición x(t)',
                    data: posiciones,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Velocidad v(t)',
                    data: velocidades,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Aceleración a(t)',
                    data: aceleraciones,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            scales: {
                x: {
                    title: { display: true, text: 'Tiempo (t)' }
                },
                y: { title: { display: true, text: 'Valor' } }
            }
        }
    });

    // Mostrar el gráfico inicialmente
    document.getElementById("graficosMovimiento").style.display = "block";
}

function graficarMovimientoForzado(masa1, masa2, constanteElasticidad, fuerzaExterna, frecuenciaExterna) {
    const ctx = document.getElementById("graficosMovimiento").getContext("2d");
    let tiempos = [];
    let posiciones = [];
    let velocidades = [];
    let aceleraciones = [];
    let dt = 0.01; // Paso de tiempo
    //tiempoMax = 10; // Tiempo total de simulación
    
    // Parámetros del sistema
    const M = masa1 + masa2;
     wo = Math.sqrt(constanteElasticidad / M); // Frecuencia natural
    delta;
    let C;
    resonancia = false;

    if (Math.round(wo) === Math.round(frecuenciaExterna)) {
        // Caso de resonancia
        C = (fuerzaExterna) / (2 * wo * M);
        resonancia = true;
    } else {
        // Caso sin resonancia
        delta = wo > frecuenciaExterna ? 0 : Math.PI; // Determinar desfase
        C = (fuerzaExterna * Math.cos(delta)) / (M * (wo * wo - frecuenciaExterna * frecuenciaExterna));
    }

    // Calcular posición, velocidad y aceleración
    for (let t = 0; t <= tiempoMax; t += dt) {
        tiempos.push(parseFloat(t.toFixed(2)));

        let x3, v3, a3;

        if (resonancia) {
            // Caso de resonancia: x(t) = C * t * sin(wo * t)
            x3 = C * t * Math.sin(wo * t);
            v3 = C * (Math.sin(wo * t) + wo * t * Math.cos(wo * t));
            a3 = 2 * C * wo * Math.cos(wo * t) - C * wo * wo * t * Math.sin(wo * t);
        } else {
            // Caso sin resonancia: x(t) = C * cos(frecuenciaExterna * t - delta)
            x3 = C * Math.cos(frecuenciaExterna * t - delta);
            v3 = -C * frecuenciaExterna * Math.sin(frecuenciaExterna * t - delta);
            a3 = -C * frecuenciaExterna * frecuenciaExterna * Math.cos(frecuenciaExterna * t - delta);
        }

        posiciones.push(x3);
        velocidades.push(v3);
        aceleraciones.push(a3);
    }

    // Destruir el gráfico previo si existe
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Crea el gráfico con los tres datasets
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: tiempos,
            datasets: [
                {
                    label: 'Posición x(t)',
                    data: posiciones,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Velocidad v(t)',
                    data: velocidades,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Aceleración a(t)',
                    data: aceleraciones,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            scales: {
                x: {
                    title: { display: true, text: 'Tiempo (t)' }
                },
                y: {
                    title: { display: true, text: 'Valor' }
                }
            }
        }
    });

    // Mostrar el gráfico inicialmente
    document.getElementById("graficosMovimiento").style.display = "block";
}

function mostrarEcuacionMovimientoMAS(masa1, constanteElasticidad, x0, v0) {
    anguloCorregido; //angulo corregido
    // Calcular la frecuencia angular ω0
    omega0 = Math.sqrt(constanteElasticidad / (masa1+masa2));
    console.log("x0 (condición inicial posición):", x0);
    console.log("v0 (condición inicial velocidad):", v0);
    if (omega0 === 0) {
        console.error("La frecuencia angular ω0 es cero. Verifica tus parámetros.");
        return;
    }
    if (v0 === 0) {
       if (x0<0) {
        anguloCorregido = Math.PI;
        }else if (x0>0) {
            anguloCorregido = 0;
        }else if (x0===0) {
           alert("La posición inicial es cero, al igual que la velocidad. No se puede calcular la ecuación del movimiento porque el movimiento es nulo.");
        }
    }
    if (x0 === 0) {
        if (v0>0) {
            anguloCorregido = 3*Math.PI/2;
        }else if (v0<0) {
            anguloCorregido = 3*Math.PI/2;
        }else if (v0===0) {
            alert("La posición inicial es cero, al igual que la velocidad. No se puede calcular la ecuación del movimiento porque el movimiento es nulo.");
        }
    }
    // Calcular la fase φ usando las ecuaciones de posición y velocidad en t = 0
    let ecuacionParaAngulo=(-v0/(omega0*x0));
    let angulo = Math.atan(ecuacionParaAngulo); // φ = arctan(-v0 / (ω0 * x0))
    //gravedad
    let g=9.81;

    //Amplitud fija inicial
     A=(coeficienteFriccion*g*(masa1+masa2))/constanteElasticidad;

    // Calcular coseno y seno del ángulo φ en t = 0
    let cosPhi = x0 / A;
    let sinPhi = -v0 / (A * omega0);

    // Tomar el valor absoluto de la fase φ
    let anguloAbsoluto = Math.abs(angulo);

    // Determinar en qué cuadrante está el ángulo y corregirlo
    if (sinPhi >= 0 && cosPhi >= 0) {
        // Primer cuadrante, no hay corrección
        anguloCorregido=anguloAbsoluto;
        //console.log("Ángulo en el primer cuadrante");
    } else if (sinPhi >= 0 && cosPhi < 0) {
        // Segundo cuadrante
        anguloCorregido = Math.PI - anguloAbsoluto;
        //console.log("Ángulo en el segundo cuadrante, corregido restando pi");
    } else if (sinPhi < 0 && cosPhi < 0) {
        // Tercer cuadrante
        anguloCorregido = Math.PI + anguloAbsoluto;
        //console.log("Ángulo en el tercer cuadrante, corregido sumando pi");
    } else if (sinPhi < 0 && cosPhi >= 0) {
        // Cuarto cuadrante
        anguloCorregido = (2*Math.PI)-anguloAbsoluto;
        //console.log("Ángulo en el cuarto cuadrante, corregido restando 2pi");
    }
    
    // 3. Calcular la amplitud A final usando la posición inicial
    let cosenoAmplitud = Math.cos(anguloCorregido);
    
    if(x0===0){
        amplitud = v0/(-omega0*Math.sin(anguloCorregido));
    }else{
        amplitud = x0 / cosenoAmplitud; // A = x(0) / cos(φ)

    }
    console.log("A:", A);

//condición para saber si la masa pequeña no se cae 
    if (amplitud > A) {
        alert("El bloque superior se desliza porque el coeficiente de fricción es muy bajo. Revisa tus parámetros.");
        return;
    }else{
        // Actualizar la ecuación en el HTML
        bandera=true;
        let equation = document.getElementById("edo1");
        equation.innerHTML = `x(t) = ${amplitud.toFixed(2)} cos(${omega0.toFixed(2)}t + ${anguloCorregido.toFixed(2)})`;

        graficarTodasLasEcuacionesMAS(amplitud, omega0, anguloCorregido);
    }

    
}
function graficarMovimientoAmortiguado(masa1, masa2, constanteElasticidad, constanteAmortiguamiento, x0, v0) {
    const ctx = document.getElementById("graficosMovimiento").getContext("2d");
    let tiempos = [];
    let posiciones = [];
    let velocidades = [];
    let aceleraciones = [];
    let dt = 0.01; // Paso de tiempo
    //tiempoMax = 10; // Tiempo total de simulación

    // Parámetros del sistema
    let M = masa1 + masa2;
    let r = constanteAmortiguamiento / (2 * M); // r = B / (2M)
    let omega0Squared = constanteElasticidad / M;

    if (omega0Squared > Math.round(r * r)) {
        // Caso subamortiguado
        let omega = Math.sqrt(omega0Squared - r * r);
        let ecuacionParaAngulo = ((-v0 - r * x0) / (omega * x0));
        let phi = Math.atan(ecuacionParaAngulo);
        let C = x0 / Math.cos(phi); // Amplitud para el subamortiguado

        for (let t = 0; t <= tiempoMax; t += dt) {
            tiempos.push(parseFloat(t.toFixed(2)));
            // Posición x(t)
            let x = C * Math.exp(-r * t) * Math.cos(omega * t + phi);
            // Velocidad v(t) = derivada de la posición
            let v = -C * Math.exp(-r * t) * (r * Math.cos(omega * t + phi) + omega * Math.sin(omega * t + phi));
            // Aceleración a(t) = segunda derivada de la posición
            let a = -C * Math.exp(-r * t) * ((r * r + omega * omega) * Math.cos(omega * t + phi) + 2 * r * omega * Math.sin(omega * t + phi));

            posiciones.push(x);
            velocidades.push(v);
            aceleraciones.push(a);
        }

    } else if (Math.round(omega0Squared) === Math.round(r * r)) {
        // Caso críticamente amortiguado
        let c1 = x0;
        let c2 = v0 + r * x0;

        for (let t = 0; t <= tiempoMax; t += dt) {
            tiempos.push(parseFloat(t.toFixed(2)));
            // Posición x(t)
            let x = (c1 + c2 * t) * Math.exp(-r * t);
            // Velocidad v(t)
            let v = (c2 - r * (c1 + c2 * t)) * Math.exp(-r * t);
            // Aceleración a(t)
            let a = (r * r * (c1 + c2 * t) - 2 * r * c2) * Math.exp(-r * t);

            posiciones.push(x);
            velocidades.push(v);
            aceleraciones.push(a);
        }

    } else {
        // Caso sobreamortiguado
        let s1 = -r + Math.sqrt(r * r - omega0Squared);
        let s2 = -r - Math.sqrt(r * r - omega0Squared);
        let denominator = s2 - s1;
        let c2 = (v0 - s1 * x0) / denominator;
        let c1 = x0 - c2;

        for (let t = 0; t <= tiempoMax; t += dt) {
            tiempos.push(parseFloat(t.toFixed(2)));
            // Posición x(t)
            let x = c1 * Math.exp(s1 * t) + c2 * Math.exp(s2 * t);
            // Velocidad v(t)
            let v = c1 * s1 * Math.exp(s1 * t) + c2 * s2 * Math.exp(s2 * t);
            // Aceleración a(t)
            let a = c1 * s1 * s1 * Math.exp(s1 * t) + c2 * s2 * s2 * Math.exp(s2 * t);

            posiciones.push(x);
            velocidades.push(v);
            aceleraciones.push(a);
        }
    }

    // Destruir el gráfico previo si existe
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    console.log(tiempos);
    // Crea el gráfico con los tres datasets
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: tiempos,
            datasets: [
                {
                    label: 'Posición x(t)',
                    data: posiciones,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Velocidad v(t)',
                    data: velocidades,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    fill: false
                },
                {
                    label: 'Aceleración a(t)',
                    data: aceleraciones,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            scales: {
                x: {
                    title: { display: true, text: 'Tiempo (t)' }
                },
                y: {
                    title: { display: true, text: 'Valor' }
                    
                }
            }
        }
    });

    // Mostrar el gráfico inicialmente
    document.getElementById("graficosMovimiento").style.display = "block";
}


function mostrarEcuacionMovimientoAmortiguado(masa1, masa2, constanteElasticidad, constanteAmortiguamiento, x0, v0) {
    let M = masa1 + masa2;
     r = constanteAmortiguamiento / (2 * M); // r = B / (2M)
    let omega0Squared = constanteElasticidad / M;
    console.log("Valores iniciales:");
    console.log("M (masa total):", M);
    console.log("r (gamma):", r);
    console.log("omega0Squared (ω0^2):", omega0Squared);
    console.log("x0 (condición inicial posición):", x0);
    console.log("v0 (condición inicial velocidad):", v0);
    if (omega0Squared > Math.round(r * r) ) {
        tipoAmortiguamiento='1';
        omega = Math.sqrt(omega0Squared - r * r);
        let ecuacionParaAngulo=((-v0-r*x0)/(omega*x0));
        let phi = Math.atan(ecuacionParaAngulo); 

        // Tomar el valor absoluto de la fase φ
        let anguloAbsoluto = Math.abs(phi);
        // Calcular el ángulo corregido
        //el coseno depende del signo de la posición inicial
        //el seno depende de la velocidad incial y del signo obtenido para el coseno
        // Determinar en qué cuadrante está el ángulo y corregirlo
        if (x0 >= 0) { // Primer o cuarto cuadrante: coseno positivo
            if(v0>= 0){ //cuarto cuadrante: el seno debe ser negativo
                anguloCorregido = (2 * Math.PI) - anguloAbsoluto;
            }else{//velocidad negativa: seno positivo
                //primer cuadrante :D
                anguloCorregido = anguloAbsoluto;
            }
        } else{//posición inicial negativa: coseno negativo
            if(v0>= 0){//velocidad positiva: seno positivo
                //segundo cuadrante
                if(v0>=x0*r){
                    anguloCorregido = Math.PI +anguloAbsoluto;
                    
                }else{
                anguloCorregido = Math.PI -anguloAbsoluto;
                }
            }else{//velocidad negativa: seno negativo
                //tercer cuadrante :D
                anguloCorregido = Math.PI + anguloAbsoluto;
            }
        }
        //gravedad
       let g=9.81;
        C = x0 / Math.cos(anguloCorregido); // Amplitud para el subamortiguado
        //Amplitud fija inicial
        let A=(coeficienteFriccion*g*(masa1+masa2))/constanteElasticidad;
    //condición para saber si la masa pequeña no se cae    
        if (C > A) {
            alert("El bloque superior se desliza porque el coeficiente de fricción es muy bajo. Revisa tus parámetros.");
            return;
        }else{
            bandera=true;
            let equation = document.getElementById("edo1");
            equation.innerHTML = `x(t) = ${C.toFixed(2)} e<sup>(-${r.toFixed(2)}t)</sup>cos(${omega.toFixed(2)}t + ${anguloCorregido.toFixed(2)})`;
        }
    } else if (Math.round(omega0Squared) === Math.round(r * r)) {
        //Amortiguamiento critico
        tipoAmortiguamiento='2';
        c1 = x0;
        c2 = v0 + r * x0;
          // Amplitud máxima en el críticamente amortiguado
          // Calcular el tiempo en que x(t) es máxima
        let tMax = (c2-(r*c1)) / (r*c2); // Suponiendo que c2 no es cero
        let amplitudMaxima_critica = (c1 + c2 * tMax) * Math.exp(-r * tMax);  
        let A=(coeficienteFriccion*9.81*(masa1+masa2))/constanteElasticidad;      
        if (amplitudMaxima_critica > A) {
            alert("La amplitud máxima en el caso críticamente amortiguado excede la amplitud inicial, verifica los parámetros.");
            return;
        }else{
            bandera=true;
            let equation = document.getElementById("edo1");
            equation.innerHTML = `x(t) = (${+c1.toFixed(2)} + ${c2.toFixed(2)} t) e<sup>(-${r.toFixed(2)}t)</sup>`;
        }
        

    } else {
        //Sobreamortiguado
        tipoAmortiguamiento='3';
        console.log("sobreamortiguado");
        s1 = -r + (Math.sqrt((r * r) - omega0Squared));
        s2 = -r - (Math.sqrt((r * r) - omega0Squared));
        denominator = s2 - s1;
        c2 = (v0 - (s1 * x0)) / denominator;
        c1 = x0 - c2;
        // Amplitud máxima en el sobreamortiguado
        let A_sobreamortiguado = Math.abs(c1) + Math.abs(c2);
        let A=(coeficienteFriccion*(9.81)*(masa1+masa2))/constanteElasticidad;
        if (A_sobreamortiguado > A) {
            alert("La amplitud máxima en el caso sobreamortiguado excede la amplitud inicial, verifica los parámetros.");
            return;
        }else{
            bandera=true;
            console.log("s1",s1);
            console.log("s2",s2);
            let equation = document.getElementById("edo1");
            equation.innerHTML = `x(t) =  ${c1.toFixed(3)} e<sup>(${s1.toFixed(2)} t)</sup> +( ${c2.toFixed(3)} e<sup>(${s2.toFixed(2)} t)</sup>)`;
        }
        
    }
    // Graficar las ecuaciones
    graficarMovimientoAmortiguado(masa1, masa2, constanteElasticidad, constanteAmortiguamiento, x0, v0);
}
function mostrarEcuacionMovimientoForzado(masa1, masa2, constanteElasticidad, fuerzaExterna, frecuenciaExterna) {
    wo = Math.sqrt(constanteElasticidad / (masa1 + masa2)); // Frecuencia natural
    //Amplitud fija inicial
    A=(coeficienteFriccion*9.81*(masa1+masa2))/constanteElasticidad;
    resonancia = false;
    bandera=true;
    if (Math.round(wo) === Math.round(frecuenciaExterna)) {
        // Caso en resonancia
        resonancia = true;
        C = (fuerzaExterna) / (2 * wo * (masa1 + masa2));
        //condición para saber si la masa pequeña no se cae 
        if (C > A) {
            alert("El bloque superior se desliza porque el coeficiente de fricción es muy bajo. Revisa tus parámetros.");
            return;
        }else{
            /// Imprimir la ecuación
            let equation = document.getElementById('edo1');
            equation.innerHTML = `x(t) = ${C.toFixed(2)}t sen(${wo.toFixed(2)}t)`;
        }
        
    } else {
        // Caso sin resonancia
        if (wo > frecuenciaExterna) {
            delta = 0; // Sin desfase
        } else {
            delta = Math.PI; // Desfase de π
        }
        C = (fuerzaExterna * Math.cos(delta)) / ((masa1 + masa2) * ((wo * wo) - (frecuenciaExterna * frecuenciaExterna)));
        //condición para saber si la masa pequeña no se cae 
        if (C > A) {
            alert("El bloque superior se desliza porque el coeficiente de fricción es muy bajo. Revisa tus parámetros.");
            return;
        }else{
            // Imprimir la ecuación
            let equation = document.getElementById('edo1');
            equation.innerHTML = `x(t) = ${C.toFixed(2)} cos(${frecuenciaExterna.toFixed(2)}t - ${delta.toFixed(2)})`;
        }
        
    }

    // Graficar de acuerdo al caso
    graficarMovimientoForzado(masa1, masa2, constanteElasticidad, fuerzaExterna, frecuenciaExterna);
}

function mostrarEcuacionMovimientoForzadoAmortiguado(masa1, masa2, constanteAmortiguamiento, constanteElasticidad, fuerzaExterna, frecuenciaExterna){

    // Calcular los valores de γ y omega0
    let gamma = constanteAmortiguamiento / (2 * (masa1 + masa2));
    let omega0 = Math.sqrt(constanteElasticidad / (masa1 + masa2));
    A=(coeficienteFriccion*9.81*(masa1+masa2))/constanteElasticidad;
    
    console.log('fe '+fuerzaExterna);
    console.log('masa1+masa2 '+(masa1+masa2));
    console.log('frex '+frecuenciaExterna);
    console.log('omega02 '+omega0*omega0);
    // Calcular A y δ
    delta = Math.atan((2 * gamma * frecuenciaExterna) / (Math.pow(omega0, 2) - Math.pow(frecuenciaExterna, 2)));
    amplitud = (fuerzaExterna/(masa1 + masa2) ) /(Math.sqrt(Math.pow(((omega0*omega0) - (frecuenciaExterna*frecuenciaExterna)), 2) + Math.pow((2 * gamma * frecuenciaExterna), 2)));
    console.log('amplitud '+amplitud);
    console.log('gamma '+gamma);
    console.log('omega0 '+omega0);
    console.log('delta '+delta);

    //Corregir el delta de acuerdo al cuadrante al que pertenece
    let seno=0;
    let coseno=0;
    //miramos si el numerador de delta es positivo o negativo (este corresponde al seno)
    if(gamma<0){//si gamma es negativo
        if(frecuenciaExterna<0){ //si la frecuencia también es negativa, el numerador es positivo, ergo, el seno es positivo
            seno=1;//seno positivo
        }else{//si tienen signos contrarios, el numerador es negativo
            seno=-1;//seno negativo
        }
    }else{//si gamma es positivo
        if(frecuenciaExterna>=0){//frecuencia también positiva, el numerador es positivo
            seno=1;
        }else{//tienen signos contrarios, entonces el numerador es negativo
            seno=-1//
        }
    }
    //miramos si el denominador de delta es positivo o negativo (este corresponde al coseno)
    if(omega0*omega0>frecuenciaExterna*frecuenciaExterna){ //si el omega0 al cuadrado es mayor que la frecuencia externa al cuadrado, el denominador es positivo
        coseno=1;//el coseno es positivo
    }else{//si le frecuenciaExterna^2 es mayor al omega0^2, el denominador es negativo
        coseno=-1;//el coseno es negativo
    }
    //Conociendo los signos, podemos determinar el cuadrante
    if(seno>=0 && coseno>=0){//si ambos son positivos, están en el primer cuadrante
        delta=Math.abs(delta);
    }else if(seno>=0 && coseno<0){//seno positivo, coseno negativo, segundo cuadrante
        delta=Math.PI- Math.abs(delta);
    }else if(seno<0 && coseno <0){//seno negativo y coseno negativo, tercer cuadrante
        delta=Math.PI + Math.abs(delta);
    }else{//seno negativo y coseno positivo, cuarto cuadrante
        delta= (2*Math.PI) - Math.abs(delta);
    }
    bandera=true;
    
    if (amplitud > A) {
        alert("El bloque superior se desliza porque el coeficiente de fricción es muy bajo. Revisa tus parámetros.");
        return;
    }else{
        // Actualizar la ecuación en el HTML
        let equation = document.getElementById("edo1");
        equation.innerHTML =`x(t) = ${amplitud.toFixed(3)} cos(${frecuenciaExterna.toFixed(2)}t -(${delta.toFixed(2)}))`;
    }

    graficarTodasLasEcuacionesForzadoAmortiguado(amplitud,frecuenciaExterna,delta);
    
}

document.getElementById('tipoGrafica').addEventListener('change', function() {
    let seleccion = this.value;
    
    // Mostrar el contenedor de las gráficas
    //document.getElementById("divGraficaMovimiento").style.display = "block";

    // Dependiendo de la selección, ocultar o mostrar las gráficas individuales
    if (chartInstance) {
        // Mostrar todas las gráficas
        if (seleccion === "14") {
            chartInstance.data.datasets[0].hidden=false, // Posición
            chartInstance.data.datasets[1].hidden=false, // Velocidad
            chartInstance.data.datasets[2].hidden=false, // Aceleración
            chartInstance.options.scales.y.title.text = 'Valor'; // Título genérico para el eje Y
        } else if (seleccion === "11") {
            chartInstance.data.datasets[0].hidden=false; // Mostrar solo posición
            chartInstance.data.datasets[1].hidden = true; // Velocidad
            chartInstance.data.datasets[2].hidden = true; // Aceleración
            chartInstance.options.scales.y.title.text = 'Posición (x)'; // Actualiza el título del eje Y
        } else if (seleccion === "12") {
            chartInstance.data.datasets[0].hidden=true; // Posicion
            chartInstance.data.datasets[1].hidden = false; // Mostrar solo Velocidad
            chartInstance.data.datasets[2].hidden = true; // Aceleración
            chartInstance.options.scales.y.title.text = 'Velocidad (v)'; // Actualiza el título del eje Y
        } else if (seleccion === "13") {
            chartInstance.data.datasets[0].hidden = true; // Posición
            chartInstance.data.datasets[1].hidden = true; // Velocidad
            chartInstance.data.datasets[2].hidden=false; // Mostrar solo aceleración
            chartInstance.options.scales.y.title.text = 'Aceleración (a)'; // Actualiza el título del eje Y
        }
        chartInstance.update(); // Actualizar el gráfico
    }
});
// Cuando se presiona el botón de simular
document.getElementById('Calcular').addEventListener('click', function (e) {
    e.preventDefault();
    bandera=false;
    // Recoger los valores ingresados por el usuario
    masa1 = parseFloat(document.getElementById('masa1').value);
    masa2 = parseFloat(document.getElementById('masa2').value);
    constanteElasticidad = parseFloat(document.getElementById('constanteElasticidad').value);
    coeficienteFriccion = parseFloat(document.getElementById('coeficienteFriccion').value);
    constanteAmortiguamiento=parseFloat(document.getElementById('amortiguamiento').value);
    frecuenciaExterna = parseFloat(document.getElementById('frecuenciaExterna').value);
    fuerzaExterna = parseFloat(document.getElementById('fuerzaExterna').value);
    x0 = parseFloat(document.getElementById('posicionInicial').value);
    v0 = parseFloat(document.getElementById('velocidadInicial').value);
    tiempoMax = parseFloat(document.getElementById('tiempoGraficas').value);
    tipoMov = document.getElementById('tipoMovimiento').value;
    // Validación: masa2 debe ser menor que masa1
    if (masa2 >= masa1) {
        alert("La masa 2 debe ser menor que la masa 1.");
        return;
    }
    //Mostrar la ecuación de movimiento
    switch(tipoMov){
        case "1":
            mostrarEcuacionMovimientoMAS(masa1, constanteElasticidad, x0, v0);
            break;
        case "2":
            mostrarEcuacionMovimientoAmortiguado(masa1, masa2, constanteElasticidad, constanteAmortiguamiento, x0, v0);
            break;
        case "3":
            mostrarEcuacionMovimientoForzado(masa1, masa2, constanteElasticidad, fuerzaExterna, frecuenciaExterna);
            break;
        case "4":
            mostrarEcuacionMovimientoForzadoAmortiguado(masa1, masa2, constanteAmortiguamiento, constanteElasticidad, fuerzaExterna, frecuenciaExterna);
            break;
    }
    if(bandera){
        // Inicia la simulación
        console.log('entra a bandera');
        simulate(masa1, masa2, constanteElasticidad, coeficienteFriccion,constanteAmortiguamiento, fuerzaExterna,frecuenciaExterna, x0, v0, tipoMov);
    }
    
});
// Llama a init() cuando cargue la página para que dibuje las masas estáticas
window.onload = init;
