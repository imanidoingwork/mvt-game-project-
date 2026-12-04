// VARIABLE:
// Tracks the player's current Resilience Level (starts at 1, wins at 53).
let resilience = 1;

// FUNCTION:
// Updates the Resilience Level on screen and checks if the player won.
function updateResilience(change) {
  resilience += change;

  // Keep resilience from dropping below Level 1
  if (resilience < 1) {
    resilience = 1;
  }

  // OUTPUT:
  // Updates the number shown in the top HUD.
  document.getElementById("resilienceLevel").textContent = resilience;

  // CONDITIONAL:
  // Shows the Win Screen once the player reaches Level 53.
  if (resilience >= 53) {
    document.getElementById("winScreen").classList.remove("hidden");
  }
}

// FUNCTION:
// Resets the game back to Resilience Level 1 and resets the Job Title.
function resetGame() {
  resilience = 1;
  document.getElementById("resilienceLevel").textContent = resilience;
  document.getElementById("currentJob").textContent = "Town Explorer";
  document.getElementById("winScreen").classList.add("hidden");
}

// VARIABLES:
// Connects to the main town HTML canvas so JavaScript can draw the town and characters.
const canvas = document.getElementById("townCanvas");
const ctx = canvas.getContext("2d");

// OBJECT:
// Stores the player's starting position on the road and walking speed.
const player = {
  x: 435,
  y: 150,
  speed: 18
};

// FUNCTION:
// Draws a stick figure with a chiseled "mew" face at (x, y).
function drawMewStickFigure(x, y, label) {
  ctx.strokeStyle = "#1b4332";
  ctx.lineWidth = 3;

  // Stick body, arms, and legs
  ctx.beginPath();
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x, y + 48); // torso
  ctx.moveTo(x - 16, y + 30);
  ctx.lineTo(x + 16, y + 30); // arms
  ctx.moveTo(x, y + 48);
  ctx.lineTo(x - 14, y + 70); // left leg
  ctx.moveTo(x, y + 48);
  ctx.lineTo(x + 14, y + 70); // right leg
  ctx.stroke();

  // Chiseled "mew" head shape (sharp jawline)
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 16); // top-left forehead
  ctx.lineTo(x + 14, y - 16); // top-right forehead
  ctx.lineTo(x + 16, y + 4);  // sharp right cheekbone
  ctx.lineTo(x, y + 18);      // pointed chiseled chin
  ctx.lineTo(x - 16, y + 4);  // sharp left cheekbone
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mew facial expression (intense eyebrows, focused eyes, jawline contour, smirk)
  ctx.lineWidth = 2;
  ctx.beginPath();
  // Eyebrows
  ctx.moveTo(x - 10, y - 8);
  ctx.lineTo(x - 3, y - 5);
  ctx.moveTo(x + 10, y - 8);
  ctx.lineTo(x + 3, y - 5);
  // Eyes
  ctx.moveTo(x - 9, y - 3);
  ctx.lineTo(x - 4, y - 3);
  ctx.moveTo(x + 4, y - 3);
  ctx.lineTo(x + 9, y - 3);
  // Cheekbone shadow line
  ctx.moveTo(x + 10, y + 2);
  ctx.lineTo(x + 5, y + 9);
  // Smirk
  ctx.moveTo(x - 5, y + 9);
  ctx.quadraticCurveTo(x, y + 12, x + 6, y + 8);
  ctx.stroke();

  // Character name label above head
  ctx.fillStyle = "#1b4332";
  ctx.font = "bold 13px Arial";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y - 22);
}

// ARRAY OF OBJECTS:
// Stores the mew-faced townspeople, their positions, and communication choices.
const npcs = [
  {
    name: "Chad",
    x: 330,
    y: 225,
    talked: false,
    prompt: "Chad looks stressed about a group project deadline. How do you respond?",
    choices: [
      {
        text: "Listen calmly and offer to help break it into small steps.",
        change: 2,
        feedback: "Great communication! Chad feels supported. (+2 Resilience)"
      },
      {
        text: "Tell him it's not your problem and walk away.",
        change: -1,
        feedback: "Ignoring a friend lowers town vibes. (-1 Resilience)"
      }
    ]
  },
  {
    name: "Mewlissa",
    x: 560,
    y: 225,
    talked: false,
    prompt: "Mewlissa says someone misunderstood her text message. What do you suggest?",
    choices: [
      {
        text: "Suggest talking clearly in person to clear up the mix-up.",
        change: 2,
        feedback: "Clear communication builds trust! (+2 Resilience)"
      },
      {
        text: "Tell her to send an angry reply right away.",
        change: -1,
        feedback: "Reacting in anger makes things worse. (-1 Resilience)"
      }
    ]
  }
];

// VARIABLES:
// Connect to the visual sports & jobs mini-game canvas and track animation state.
const sportCanvas = document.getElementById("sportCanvas");
const sportCtx = sportCanvas.getContext("2d");

let activeZone = null;
let targetPos = 0;         // Moves 0 to 100 across the action screen
let targetDir = 1;         // 1 = moving forward, -1 = moving back
let sportTimer = null;
let canAttemptPlay = false;
let playOutcome = "ready"; // "ready", "hit", or "miss"

// ARRAY OF OBJECTS:
// Stores the three playable sports zones spaced neatly across the expanded town map (+5 Resilience).
const sportsZones = [
  {
    name: "Baseball Diamond",
    type: "baseball",
    points: 5,
    x: 25,
    y: 20,
    width: 170,
    height: 95,
    color: "#d4a373",
    prompt: "Baseball Batting Practice: Press SPACEBAR or click Swing Bat when the pitched ball crosses home plate!",
    buttonText: "Swing Bat!",
    winMessage: "HOME RUN! You crushed it over the fence! (+5 Resilience)",
    missMessage: "Strike! Keep your eye on the ball and click Play Again!"
  },
  {
    name: "Basketball Court",
    type: "basketball",
    points: 5,
    x: 710,
    y: 20,
    width: 165,
    height: 95,
    color: "#f4a261",
    prompt: "Basketball Shot Challenge: Press SPACEBAR or click Shoot Ball when the aim ring lines up with the hoop!",
    buttonText: "Shoot Ball!",
    winMessage: "SWISH! Nothing but net! (+5 Resilience)",
    missMessage: "Rimmed out! Reset your form and click Play Again!"
  },
  {
    name: "Football Field",
    type: "football",
    points: 5,
    x: 270,
    y: 400,
    width: 210,
    height: 95,
    color: "#52b788",
    prompt: "Football Passing Drill: Press SPACEBAR or click Throw Pass when your receiver runs into the target zone!",
    buttonText: "Throw Pass!",
    winMessage: "TOUCHDOWN! Right in the breadbasket! (+5 Resilience)",
    missMessage: "Incomplete pass! Click Play Again to run the route again!"
  }
];

// ARRAY OF OBJECTS:
// Stores neighborhood houses around Low Town Reckless.
const houses = [
  { label: "Chad's House", x: 25, y: 185, width: 105, height: 75, roofColor: "#bc4749" },
  { label: "Mewlissa's House", x: 150, y: 185, width: 105, height: 75, roofColor: "#457b9d" },
  { label: "Your House", x: 25, y: 410, width: 115, height: 75, roofColor: "#e76f51" }
];

// ARRAY OF OBJECTS:
// Stores the 5 playable job buildings with custom mini-game settings (+4 Resilience per shift).
const jobBuildings = [
  {
    name: "Chill Bean Cafe",
    jobTitle: "Barista",
    type: "cafe",
    points: 4,
    x: 245,
    y: 20,
    width: 145,
    height: 95,
    color: "#ddb892",
    prompt: "Cafe Shift (Barista): Press SPACEBAR or click Pour Latte when the milk reaches the green foam line!",
    buttonText: "Pour Latte!",
    winMessage: "PERFECT LATTE! Happy customer! (+4 Resilience)",
    missMessage: "Overflowed! Wipe the counter and click Play Again!"
  },
  {
    name: "Low Town School",
    jobTitle: "Teacher",
    type: "school",
    points: 4,
    x: 475,
    y: 20,
    width: 145,
    height: 95,
    color: "#f9c74f",
    prompt: "School Shift (Teacher): Press SPACEBAR or click Share Idea when the lightbulb enters the star zone!",
    buttonText: "Share Idea!",
    winMessage: "A+ LESSON! Students understood the concept! (+4 Resilience)",
    missMessage: "Missed the timing! Regroup the class and click Play Again!"
  },
  {
    name: "Downtown Office",
    jobTitle: "Office Worker",
    type: "office",
    points: 4,
    x: 720,
    y: 180,
    width: 155,
    height: 95,
    color: "#90be6d",
    prompt: "Office Shift (Office Worker): Press SPACEBAR or click Stamp File as the report slides under the stamp!",
    buttonText: "Stamp File!",
    winMessage: "APPROVED ON TIME! Great focus! (+4 Resilience)",
    missMessage: "Missed the folder! Grab the next report and click Play Again!"
  },
  {
    name: "Police Station",
    jobTitle: "Police Officer",
    type: "police",
    points: 4,
    x: 515,
    y: 400,
    width: 165,
    height: 95,
    color: "#4ea8de",
    prompt: "Police Chase (Police Officer): Press SPACEBAR or click Activate Sirens when your cruiser pulls into the green catch zone!",
    buttonText: "Activate Sirens!",
    winMessage: "SAFE PULL-OVER! Speeder stopped safely! (+4 Resilience)",
    missMessage: "They pulled ahead! Hit the gas and click Play Again!"
  },
  {
    name: "Fire Station",
    jobTitle: "Firefighter",
    type: "fire",
    points: 4,
    x: 710,
    y: 400,
    width: 165,
    height: 95,
    color: "#f94144",
    prompt: "Fire Station Shift (Firefighter): Press SPACEBAR or click Spray Hose when the water nozzle aims at the fire!",
    buttonText: "Spray Hose!",
    winMessage: "FIRE OUT! Town park is safe! (+4 Resilience)",
    missMessage: "Missed the flames! Re-aim the hose and click Play Again!"
  }
];

// FUNCTION:
// Draws a mini mew-faced player inside the sports & jobs action screen.
function drawMiniMewPlayer(ctx2, x, y) {
  ctx2.strokeStyle = "#1b4332";
  ctx2.lineWidth = 2.5;

  // Body, arms, legs
  ctx2.beginPath();
  ctx2.moveTo(x, y + 12);
  ctx2.lineTo(x, y + 32);
  ctx2.moveTo(x - 11, y + 20);
  ctx2.lineTo(x + 11, y + 20);
  ctx2.moveTo(x, y + 32);
  ctx2.lineTo(x - 9, y + 48);
  ctx2.moveTo(x, y + 32);
  ctx2.lineTo(x + 9, y + 48);
  ctx2.stroke();

  // Chiseled mew head
  ctx2.fillStyle = "#ffffff";
  ctx2.beginPath();
  ctx2.moveTo(x - 10, y - 11);
  ctx2.lineTo(x + 10, y - 11);
  ctx2.lineTo(x + 11, y + 3);
  ctx2.lineTo(x, y + 12);
  ctx2.lineTo(x - 11, y + 3);
  ctx2.closePath();
  ctx2.fill();
  ctx2.stroke();

  // Mew eyes & smirk
  ctx2.beginPath();
  ctx2.moveTo(x - 6, y - 3);
  ctx2.lineTo(x - 2, y - 3);
  ctx2.moveTo(x + 2, y - 3);
  ctx2.lineTo(x + 6, y - 3);
  ctx2.moveTo(x - 3, y + 5);
  ctx2.lineTo(x + 4, y + 4);
  ctx2.stroke();
}

// FUNCTION:
// Draws the live animated visual scene for all 3 sports AND all 5 jobs (including Police Chase).
function drawSportScene() {
  if (!activeZone || !activeZone.type) return;

  sportCtx.clearRect(0, 0, sportCanvas.width, sportCanvas.height);

  if (activeZone.type === "baseball") {
    sportCtx.fillStyle = "#b7e4c7";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);
    sportCtx.fillStyle = "#e6ccb2";
    sportCtx.fillRect(0, 130, sportCanvas.width, 60);

    sportCtx.fillStyle = "#ffffff";
    sportCtx.fillRect(75, 138, 26, 10);
    sportCtx.strokeStyle = "#2d6a4f";
    sportCtx.setLineDash([4, 4]);
    sportCtx.strokeRect(65, 92, 46, 36);
    sportCtx.setLineDash([]);

    drawMiniMewPlayer(sportCtx, 50, 95);
    sportCtx.strokeStyle = "#7f4f24";
    sportCtx.lineWidth = 4;
    sportCtx.beginPath();
    if (playOutcome === "hit") {
      sportCtx.moveTo(60, 112);
      sportCtx.lineTo(98, 102);
    } else {
      sportCtx.moveTo(58, 112);
      sportCtx.lineTo(44, 82);
    }
    sportCtx.stroke();

    drawMiniMewPlayer(sportCtx, 365, 95);

    let ballX = 345 - (targetPos / 100) * 290;
    let ballY = playOutcome === "hit" ? 40 : 110;
    if (playOutcome === "hit") ballX = 330;

    sportCtx.fillStyle = "#ffffff";
    sportCtx.strokeStyle = "#e63946";
    sportCtx.lineWidth = 2;
    sportCtx.beginPath();
    sportCtx.arc(ballX, ballY, 8, 0, Math.PI * 2);
    sportCtx.fill();
    sportCtx.stroke();

  } else if (activeZone.type === "basketball") {
    sportCtx.fillStyle = "#faedcd";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);
    sportCtx.fillStyle = "#d4a373";
    sportCtx.fillRect(0, 140, sportCanvas.width, 50);

    sportCtx.fillStyle = "#ffffff";
    sportCtx.fillRect(365, 35, 8, 55);
    sportCtx.strokeStyle = "#1b4332";
    sportCtx.strokeRect(365, 35, 8, 55);

    sportCtx.strokeStyle = "#e63946";
    sportCtx.lineWidth = 4;
    sportCtx.beginPath();
    sportCtx.moveTo(335, 72);
    sportCtx.lineTo(365, 72);
    sportCtx.stroke();

    drawMiniMewPlayer(sportCtx, 85, 98);

    let aimX = 240 + (targetPos / 100) * 145;
    sportCtx.strokeStyle = "#2d6a4f";
    sportCtx.lineWidth = 3;
    sportCtx.beginPath();
    sportCtx.arc(aimX, 65, 16, 0, Math.PI * 2);
    sportCtx.stroke();

    let bballX = playOutcome === "hit" ? 350 : (playOutcome === "miss" ? 315 : 105);
    let bballY = playOutcome === "hit" ? 72 : (playOutcome === "miss" ? 45 : 115);

    sportCtx.fillStyle = "#f77f00";
    sportCtx.strokeStyle = "#1b4332";
    sportCtx.lineWidth = 2;
    sportCtx.beginPath();
    sportCtx.arc(bballX, bballY, 10, 0, Math.PI * 2);
    sportCtx.fill();
    sportCtx.stroke();

  } else if (activeZone.type === "football") {
    sportCtx.fillStyle = "#74c69d";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);
    sportCtx.fillStyle = "#2d6a4f";
    sportCtx.fillRect(340, 0, 80, sportCanvas.height);

    sportCtx.strokeStyle = "#ffffff";
    sportCtx.lineWidth = 2;
    sportCtx.setLineDash([4, 4]);
    sportCtx.beginPath();
    sportCtx.arc(360, 115, 24, 0, Math.PI * 2);
    sportCtx.stroke();
    sportCtx.setLineDash([]);

    drawMiniMewPlayer(sportCtx, 55, 95);

    let recX = 140 + (targetPos / 100) * 255;
    drawMiniMewPlayer(sportCtx, recX, 95);

    let fbX = playOutcome === "hit" ? 360 : (playOutcome === "miss" ? 280 : 72);
    let fbY = playOutcome === "hit" ? 105 : (playOutcome === "miss" ? 50 : 108);

    sportCtx.fillStyle = "#7f4f24";
    sportCtx.beginPath();
    sportCtx.ellipse(fbX, fbY, 10, 6, 0, 0, Math.PI * 2);
    sportCtx.fill();

  } else if (activeZone.type === "police") {
    // POLICE CHASE SCENE: Highway, Speeding Car, and Your Police Cruiser
    sportCtx.fillStyle = "#495057";
    sportCtx.fillRect(0, 45, sportCanvas.width, 115);

    // Dashed road lane lines
    sportCtx.strokeStyle = "#ffd166";
    sportCtx.lineWidth = 3;
    sportCtx.setLineDash([14, 10]);
    sportCtx.beginPath();
    sportCtx.moveTo(0, 102);
    sportCtx.lineTo(sportCanvas.width, 102);
    sportCtx.stroke();
    sportCtx.setLineDash([]);

    // Green catch zone right behind the speeding car
    sportCtx.fillStyle = "rgba(82, 183, 136, 0.45)";
    sportCtx.fillRect(235, 55, 65, 90);
    sportCtx.strokeStyle = "#52b788";
    sportCtx.lineWidth = 2;
    sportCtx.strokeRect(235, 55, 65, 90);

    // Speeding red car ahead on the right
    let speederX = playOutcome === "hit" ? 325 : 315;
    sportCtx.fillStyle = "#e63946";
    sportCtx.fillRect(speederX, 72, 68, 32);
    sportCtx.fillStyle = "#ffffff";
    sportCtx.fillRect(speederX + 12, 62, 38, 12);
    sportCtx.fillStyle = "#1d3557";
    sportCtx.beginPath();
    sportCtx.arc(speederX + 14, 106, 8, 0, Math.PI * 2);
    sportCtx.arc(speederX + 54, 106, 8, 0, Math.PI * 2);
    sportCtx.fill();

    // Your Police Cruiser chasing from the left
    let cruiserX = 30 + (targetPos / 100) * 265;
    sportCtx.fillStyle = "#1d3557";
    sportCtx.fillRect(cruiserX, 112, 72, 32);
    sportCtx.fillStyle = "#ffffff";
    sportCtx.fillRect(cruiserX + 18, 112, 34, 32);

    // Flashing red & blue roof siren lights
    sportCtx.fillStyle = Math.floor(targetPos) % 2 === 0 ? "#e63946" : "#4ea8de";
    sportCtx.fillRect(cruiserX + 28, 104, 16, 8);

    // Cruiser wheels
    sportCtx.fillStyle = "#000000";
    sportCtx.beginPath();
    sportCtx.arc(cruiserX + 15, 146, 8, 0, Math.PI * 2);
    sportCtx.arc(cruiserX + 57, 146, 8, 0, Math.PI * 2);
    sportCtx.fill();

  } else if (activeZone.type === "cafe") {
    // CAFE BARISTA SCENE: Pouring coffee up to the green foam target line
    sportCtx.fillStyle = "#ede0d4";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);

    drawMiniMewPlayer(sportCtx, 95, 95);

    // Coffee mug outline
    sportCtx.fillStyle = "#ffffff";
    sportCtx.fillRect(195, 45, 70, 105);
    sportCtx.strokeStyle = "#7f4f24";
    sportCtx.lineWidth = 3;
    sportCtx.strokeRect(195, 45, 70, 105);

    // Rising coffee level
    let fillHeight = (targetPos / 100) * 100;
    sportCtx.fillStyle = "#9c6644";
    sportCtx.fillRect(197, 148 - fillHeight, 66, fillHeight);

    // Green target foam line near top of mug
    sportCtx.fillStyle = "rgba(82, 183, 136, 0.55)";
    sportCtx.fillRect(195, 58, 70, 22);

  } else if (activeZone.type === "school") {
    // SCHOOL TEACHER SCENE: Chalkboard & moving lightbulb idea
    sportCtx.fillStyle = "#2d6a4f";
    sportCtx.fillRect(20, 15, 380, 155);
    sportCtx.strokeStyle = "#bc6c25";
    sportCtx.lineWidth = 5;
    sportCtx.strokeRect(20, 15, 380, 155);

    drawMiniMewPlayer(sportCtx, 80, 95);

    // Target star zone on chalkboard
    sportCtx.strokeStyle = "#f9c74f";
    sportCtx.lineWidth = 3;
    sportCtx.beginPath();
    sportCtx.arc(285, 85, 22, 0, Math.PI * 2);
    sportCtx.stroke();

    // Moving lightbulb
    let bulbX = 140 + (targetPos / 100) * 210;
    sportCtx.fillStyle = "#ffd166";
    sportCtx.beginPath();
    sportCtx.arc(bulbX, 85, 13, 0, Math.PI * 2);
    sportCtx.fill();

  } else if (activeZone.type === "office") {
    // OFFICE WORKER SCENE: Sliding report folder & approval stamp
    sportCtx.fillStyle = "#e9ecef";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);
    sportCtx.fillStyle = "#adb5bd";
    sportCtx.fillRect(0, 125, sportCanvas.width, 65);

    drawMiniMewPlayer(sportCtx, 75, 85);

    // Stamp target box on desk
    sportCtx.strokeStyle = "#2d6a4f";
    sportCtx.lineWidth = 3;
    sportCtx.strokeRect(245, 92, 65, 42);

    // Sliding file folder
    let fileX = 130 + (targetPos / 100) * 210;
    sportCtx.fillStyle = "#f9c74f";
    sportCtx.fillRect(fileX, 98, 52, 30);
    sportCtx.strokeStyle = "#1b4332";
    sportCtx.strokeRect(fileX, 98, 52, 30);

  } else if (activeZone.type === "fire") {
    // FIREFIGHTER SCENE: Aiming water stream at flickering campfire
    sportCtx.fillStyle = "#b7e4c7";
    sportCtx.fillRect(0, 0, sportCanvas.width, sportCanvas.height);

    drawMiniMewPlayer(sportCtx, 75, 95);

    // Target fire on the right
    sportCtx.fillStyle = playOutcome === "hit" ? "#adb5bd" : "#f94144";
    sportCtx.beginPath();
    sportCtx.arc(340, 125, 22, 0, Math.PI * 2);
    sportCtx.fill();

    // Moving water aim target
    let waterX = 170 + (targetPos / 100) * 210;
    sportCtx.strokeStyle = "#0077b6";
    sportCtx.lineWidth = 4;
    sportCtx.beginPath();
    sportCtx.moveTo(92, 112);
    sportCtx.lineTo(waterX, 125);
    sportCtx.stroke();

    sportCtx.fillStyle = "#4ea8de";
    sportCtx.beginPath();
    sportCtx.arc(waterX, 125, 11, 0, Math.PI * 2);
    sportCtx.fill();
  }
}

// FUNCTION:
// Stops the sports & jobs animation loop.
function stopSportTimer() {
  if (sportTimer !== null) {
    clearInterval(sportTimer);
    sportTimer = null;
  }
}

// FUNCTION:
// Starts the live visual animation for the active sport or job.
function startSportRound(zone) {
  stopSportTimer();
  targetPos = 0;
  targetDir = 1;
  canAttemptPlay = true;
  playOutcome = "ready";

  const actionBtn = document.getElementById("sportActionBtn");
  const feedbackEl = document.getElementById("dialogueFeedback");

  actionBtn.textContent = zone.buttonText;
  feedbackEl.textContent = "";
  drawSportScene();

  sportTimer = setInterval(function () {
    targetPos += targetDir * 2.3;

    if (targetPos >= 100) {
      targetPos = 100;
      targetDir = -1;
    } else if (targetPos <= 0) {
      targetPos = 0;
      targetDir = 1;
    }

    drawSportScene();
  }, 20);
}

// FUNCTION:
// Checks if the player timed their sport OR job action inside the target sweet spot.
function attemptSportPlay() {
  if (!activeZone || !activeZone.type) return;

  if (!canAttemptPlay) {
    startSportRound(activeZone);
    return;
  }

  canAttemptPlay = false;
  stopSportTimer();

  const feedbackEl = document.getElementById("dialogueFeedback");
  const actionBtn = document.getElementById("sportActionBtn");

  let scored = false;
  if (activeZone.type === "baseball" && targetPos >= 80 && targetPos <= 98) {
    scored = true;
  } else if (activeZone.type === "basketball" && targetPos >= 65 && targetPos <= 88) {
    scored = true;
  } else if (activeZone.type === "football" && targetPos >= 76 && targetPos <= 96) {
    scored = true;
  } else if (activeZone.type === "police" && targetPos >= 72 && targetPos <= 95) {
    scored = true;
  } else if (activeZone.type === "cafe" && targetPos >= 68 && targetPos <= 90) {
    scored = true;
  } else if (activeZone.type === "school" && targetPos >= 60 && targetPos <= 82) {
    scored = true;
  } else if (activeZone.type === "office" && targetPos >= 52 && targetPos <= 78) {
    scored = true;
  } else if (activeZone.type === "fire" && targetPos >= 70 && targetPos <= 92) {
    scored = true;
  }

  // Sports award +5 Resilience; Jobs award +4 Resilience and update Current Job
  const reward = activeZone.points ? activeZone.points : 5;

  if (scored) {
    playOutcome = "hit";
    if (activeZone.jobTitle) {
      document.getElementById("currentJob").textContent = activeZone.jobTitle;
    }
    updateResilience(reward);
    feedbackEl.textContent = activeZone.winMessage;
  } else {
    playOutcome = "miss";
    feedbackEl.textContent = activeZone.missMessage;
  }

  drawSportScene();
  actionBtn.textContent = "Play Again";
}

// FUNCTION:
// Opens the dialogue box with choices when the player walks near an NPC.
function openDialogue(npc) {
  stopSportTimer();
  document.getElementById("sportGameArea").classList.add("hidden");

  const box = document.getElementById("dialogueBox");
  const choicesDiv = document.getElementById("dialogueChoices");
  const feedbackEl = document.getElementById("dialogueFeedback");

  document.getElementById("npcName").textContent = npc.name;
  document.getElementById("npcPrompt").textContent = npc.prompt;
  choicesDiv.innerHTML = "";
  feedbackEl.textContent = npc.talked ? "You already talked to " + npc.name + "!" : "";

  if (!npc.talked) {
    npc.choices.forEach(function (choice) {
      const btn = document.createElement("button");
      btn.textContent = choice.text;
      btn.onclick = function () {
        npc.talked = true;
        updateResilience(choice.change);
        feedbackEl.textContent = choice.feedback;
        choicesDiv.innerHTML = "";
      };
      choicesDiv.appendChild(btn);
    });
  }

  box.classList.remove("hidden");
}

// FUNCTION:
// Opens the playable visual job mini-game (including the Police Chase) when stepping onto a job building.
function openJobDialogue(job) {
  const box = document.getElementById("dialogueBox");
  const choicesDiv = document.getElementById("dialogueChoices");

  document.getElementById("npcName").textContent = job.name + " (" + job.jobTitle + ")";
  document.getElementById("npcPrompt").textContent = job.prompt;
  choicesDiv.innerHTML = "";

  document.getElementById("sportGameArea").classList.remove("hidden");
  box.classList.remove("hidden");

  startSportRound(job);
}

// FUNCTION:
// Opens the visual playable sports screen when the player steps onto a sports zone.
function openSportsDialogue(zone) {
  const box = document.getElementById("dialogueBox");
  const choicesDiv = document.getElementById("dialogueChoices");

  document.getElementById("npcName").textContent = zone.name;
  document.getElementById("npcPrompt").textContent = zone.prompt;
  choicesDiv.innerHTML = "";

  document.getElementById("sportGameArea").classList.remove("hidden");
  box.classList.remove("hidden");

  startSportRound(zone);
}

// FUNCTION:
// Checks if the player is standing near any townsperson, job building, OR sports zone.
function checkNearbyNPC() {
  let nearNPC = false;

  npcs.forEach(function (npc) {
    const distance = Math.hypot(player.x - npc.x, player.y - npc.y);
    if (distance < 55) {
      nearNPC = true;
      activeZone = null;
      openDialogue(npc);
    }
  });

  if (nearNPC) {
    return;
  }

  // Check if the player stepped inside any job building
  let foundJob = null;
  jobBuildings.forEach(function (job) {
    const insideX = player.x >= job.x && player.x <= job.x + job.width;
    const insideY = player.y >= job.y && player.y <= job.y + job.height;
    if (insideX && insideY) {
      foundJob = job;
    }
  });

  if (foundJob) {
    if (activeZone !== foundJob) {
      activeZone = foundJob;
      openJobDialogue(foundJob);
    }
    return;
  }

  // Check if the player stepped inside any sports zone
  let foundZone = null;
  sportsZones.forEach(function (zone) {
    const insideX = player.x >= zone.x && player.x <= zone.x + zone.width;
    const insideY = player.y >= zone.y && player.y <= zone.y + zone.height;
    if (insideX && insideY) {
      foundZone = zone;
    }
  });

  if (foundZone) {
    if (activeZone !== foundZone) {
      activeZone = foundZone;
      openSportsDialogue(foundZone);
    }
  } else {
    activeZone = null;
    stopSportTimer();
    document.getElementById("sportGameArea").classList.add("hidden");
    document.getElementById("dialogueBox").classList.add("hidden");
  }
}

// FUNCTION:
// Clears and redraws the expanded town roads, houses, job buildings, sports zones, NPCs, and player.
function drawTown() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw expanded town roads
  ctx.fillStyle = "#e9edc9";
  ctx.fillRect(0, 130, canvas.width, 42);
  ctx.fillRect(0, 340, canvas.width, 42);
  ctx.fillRect(410, 0, 50, canvas.height);
  ctx.fillRect(650, 0, 45, canvas.height);

  // Draw neighborhood houses with pitched roofs
  houses.forEach(function (house) {
    ctx.fillStyle = "#fff1e6";
    ctx.fillRect(house.x, house.y + 20, house.width, house.height - 20);
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2;
    ctx.strokeRect(house.x, house.y + 20, house.width, house.height - 20);

    // Triangle roof
    ctx.fillStyle = house.roofColor;
    ctx.beginPath();
    ctx.moveTo(house.x - 5, house.y + 20);
    ctx.lineTo(house.x + house.width / 2, house.y);
    ctx.lineTo(house.x + house.width + 5, house.y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Door
    ctx.fillStyle = "#7f4f24";
    ctx.fillRect(house.x + house.width / 2 - 8, house.y + house.height - 22, 16, 22);

    // House label
    ctx.fillStyle = "#1b4332";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(house.label, house.x + house.width / 2, house.y + 36);
  });

  // Draw the 5 Job Buildings (Cafe, School, Office, Police Station, Fire Station)
  jobBuildings.forEach(function (job) {
    ctx.fillStyle = job.color;
    ctx.fillRect(job.x, job.y, job.width, job.height);
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2;
    ctx.strokeRect(job.x, job.y, job.width, job.height);

    // Door
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(job.x + job.width / 2 - 10, job.y + job.height - 24, 20, 24);
    ctx.strokeRect(job.x + job.width / 2 - 10, job.y + job.height - 24, 20, 24);

    // Building name & job title
    ctx.fillStyle = "#1b4332";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(job.name, job.x + job.width / 2, job.y + 20);
    ctx.font = "11px Arial";
    ctx.fillText("Job: " + job.jobTitle, job.x + job.width / 2, job.y + 36);
  });

  // Draw the Baseball Diamond, Basketball Court, and Football Field
  sportsZones.forEach(function (zone) {
    ctx.fillStyle = zone.color;
    ctx.fillRect(zone.x, zone.y, zone.width, zone.height);

    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2;
    ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

    ctx.fillStyle = "#1b4332";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(zone.name, zone.x + zone.width / 2, zone.y + 18);
  });

  // Draw all mew-faced townspeople
  npcs.forEach(function (npc) {
    drawMewStickFigure(npc.x, npc.y, npc.name);
  });

  // Draw the player's mew-faced stick figure
  drawMewStickFigure(player.x, player.y, "You");
}

// EVENT LISTENER:
// Moves the player with Arrow Keys/WASD and triggers sports/jobs actions with Spacebar.
document.addEventListener("keydown", function (event) {
  if (event.code === "Space" && activeZone !== null && activeZone.type) {
    event.preventDefault();
    attemptSportPlay();
    return;
  }

  let key = event.key.toLowerCase();

  if (key === "arrowup" || key === "w") {
    player.y -= player.speed;
  } else if (key === "arrowdown" || key === "s") {
    player.y += player.speed;
  } else if (key === "arrowleft" || key === "a") {
    player.x -= player.speed;
  } else if (key === "arrowright" || key === "d") {
    player.x += player.speed;
  }

  // Keep the player inside the expanded town canvas borders
  if (player.x < 25) player.x = 25;
  if (player.x > canvas.width - 25) player.x = canvas.width - 25;
  if (player.y < 35) player.y = 35;
  if (player.y > canvas.height - 75) player.y = canvas.height - 75;

  drawTown();
  checkNearbyNPC();
});

// Draw the expanded town, houses, jobs, sports zones, and characters on load
drawTown();