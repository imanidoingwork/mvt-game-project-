// VARIABLE:
// Tracks the player's current Resilience Level (starts at 1, wins at 5).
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
  // Shows the Win Screen once the player reaches Level 5.
  if (resilience >= 5) {
    document.getElementById("winScreen").classList.remove("hidden");
  }
}

// FUNCTION:
// Resets the game back to Resilience Level 1.
function resetGame() {
  resilience = 1;
  document.getElementById("resilienceLevel").textContent = resilience;
  document.getElementById("winScreen").classList.add("hidden");
}

// VARIABLES:
// Connects to the HTML canvas so JavaScript can draw the town and characters.
const canvas = document.getElementById("townCanvas");
const ctx = canvas.getContext("2d");

// OBJECT:
// Stores the player's position and walking speed.
const player = {
  x: 350,
  y: 210,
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
    x: 150,
    y: 110,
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
    x: 540,
    y: 290,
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

// FUNCTION:
// Opens the dialogue box with choices when the player walks near an NPC.
function openDialogue(npc) {
  const box = document.getElementById("dialogueBox");
  const choicesDiv = document.getElementById("dialogueChoices");
  const feedbackEl = document.getElementById("dialogueFeedback");

  document.getElementById("npcName").textContent = npc.name;
  document.getElementById("npcPrompt").textContent = npc.prompt;
  choicesDiv.innerHTML = "";
  feedbackEl.textContent = npc.talked ? "You already talked to " + npc.name + "!" : "";

  // Only show choice buttons if the player hasn't completed this conversation yet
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
// Checks if the player is standing close enough to talk to any townsperson.
function checkNearbyNPC() {
  let nearAny = false;

  npcs.forEach(function (npc) {
    const distance = Math.hypot(player.x - npc.x, player.y - npc.y);
    if (distance < 55) {
      nearAny = true;
      openDialogue(npc);
    }
  });

  if (!nearAny) {
    document.getElementById("dialogueBox").classList.add("hidden");
  }
}

// FUNCTION:
// Clears and redraws the chill town background, NPCs, and the player.
function drawTown() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw chill town walking path
  ctx.fillStyle = "#e9edc9";
  ctx.fillRect(0, 185, canvas.width, 65);
  ctx.fillRect(315, 0, 70, canvas.height);

  // Draw all mew-faced townspeople
  npcs.forEach(function (npc) {
    drawMewStickFigure(npc.x, npc.y, npc.name);
  });

  // Draw the player's mew-faced stick figure
  drawMewStickFigure(player.x, player.y, "You");
}

// EVENT LISTENER:
// Moves the player when Arrow Keys or WASD are pressed and checks for nearby NPCs.
document.addEventListener("keydown", function (event) {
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

  // Keep the player inside the town canvas borders
  if (player.x < 25) player.x = 25;
  if (player.x > canvas.width - 25) player.x = canvas.width - 25;
  if (player.y < 35) player.y = 35;
  if (player.y > canvas.height - 75) player.y = canvas.height - 75;

  drawTown();
  checkNearbyNPC();
});

// Draw the town and characters as soon as the page loads
drawTown();