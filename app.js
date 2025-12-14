class BubblesApp {
  constructor() {
    this.canvas = document.getElementById("bubblesCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.resetButton = document.getElementById("resetButton");

    // Canvas dimensions
    this.canvasWidth = this.canvas.width;
    this.canvasHeight = this.canvas.height;

    // Circle properties
    this.circleRadius = 40;
    this.circleSpacing = 80;
    this.circleStartX = 100;
    this.circleStartY = this.canvasHeight / 2;

    // Arrow properties
    this.arrowStartX = this.canvasWidth - 100;
    this.arrowLength = 60;
    this.arrowHeadSize = 15;

    // Colors for circles
    this.circleColors = ["#FFFF00", "#0000FF", "#FF0000", "#00FF00"];
    this.hitColors = ["#FFD700", "#0080FF", "#FF4444", "#00CC00"];

    // Animation properties
    this.animationSpeed = 3;
    this.animatingArrows = [];

    // Initialize circles and arrows data
    this.circles = [];
    this.arrows = [];

    this.initializeCircles();
    this.initializeArrows();

    // Bind event handlers
    this.canvas.addEventListener("click", this.handleCanvasClick.bind(this));
    this.resetButton.addEventListener("click", this.reset.bind(this));

    // Initial render
    this.render();
  }

  initializeCircles() {
    // Create 4 circles on the left side
    for (let i = 0; i < 4; i++) {
      this.circles.push({
        id: i,
        x: this.circleStartX,
        y: this.circleStartY + (i - 1.5) * this.circleSpacing,
        radius: this.circleRadius,
        color: this.circleColors[i],
        hit: false,
      });
    }
  }

  initializeArrows() {
    // Create arrows on the right side corresponding to circles
    for (let i = 0; i < 4; i++) {
      this.arrows.push({
        id: i,
        x: this.arrowStartX,
        y: this.circleStartY + (i - 1.5) * this.circleSpacing,
        targetX: this.circleStartX,
        targetY: this.circleStartY + (i - 1.5) * this.circleSpacing,
        isAnimating: false,
        isHit: false,
      });
    }
  }

  drawCircle(circle) {
    this.ctx.beginPath();
    this.ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = circle.hit ? this.hitColors[circle.id] : circle.color;
    this.ctx.fill();
    this.ctx.strokeStyle = "#333";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  drawArrow(arrow) {
    if (arrow.isHit) return; // Don't draw arrow if it has hit

    const headX = arrow.isAnimating ? arrow.x : this.arrowStartX;
    const headY = arrow.y;

    // Arrow shaft - pointing left towards circles
    this.ctx.beginPath();
    this.ctx.moveTo(headX + this.arrowLength, headY);
    this.ctx.lineTo(headX, headY);
    this.ctx.strokeStyle = "#333";
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    // Arrow head - pointing left towards circles
    this.ctx.beginPath();
    this.ctx.moveTo(headX, headY);
    this.ctx.lineTo(headX + this.arrowHeadSize, headY - this.arrowHeadSize / 2);
    this.ctx.lineTo(headX + this.arrowHeadSize, headY + this.arrowHeadSize / 2);
    this.ctx.closePath();
    this.ctx.fillStyle = "#333";
    this.ctx.fill();
  }

  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    // Draw circles
    this.circles.forEach((circle) => this.drawCircle(circle));

    // Draw arrows
    this.arrows.forEach((arrow) => this.drawArrow(arrow));
  }

  handleCanvasClick(event) {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // Check if click is inside any circle
    for (let circle of this.circles) {
      const distance = Math.sqrt(
        (clickX - circle.x) ** 2 + (clickY - circle.y) ** 2
      );
      if (distance <= circle.radius && !circle.hit) {
        this.startArrowAnimation(circle.id);
        break;
      }
    }
  }

  startArrowAnimation(circleId) {
    const arrow = this.arrows[circleId];
    if (!arrow.isAnimating && !arrow.isHit) {
      arrow.isAnimating = true;
      this.animateArrow(circleId);
    }
  }

  animateArrow(circleId) {
    const arrow = this.arrows[circleId];
    const circle = this.circles[circleId];

    if (arrow.x > circle.x) {
      // Move arrow towards circle
      arrow.x -= this.animationSpeed;
      this.render();

      // Check if arrow has reached the circle
      if (arrow.x <= circle.x + circle.radius) {
        this.hitCircle(circleId);
      } else {
        requestAnimationFrame(() => this.animateArrow(circleId));
      }
    }
  }

  hitCircle(circleId) {
    const circle = this.circles[circleId];
    const arrow = this.arrows[circleId];

    circle.hit = true;
    arrow.isHit = true;
    arrow.isAnimating = false;

    this.render();
  }

  reset() {
    // Reset all circles and arrows to initial state
    this.circles.forEach((circle) => {
      circle.hit = false;
    });

    this.arrows.forEach((arrow) => {
      arrow.x = this.arrowStartX;
      arrow.isAnimating = false;
      arrow.isHit = false;
    });

    this.render();
  }
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new BubblesApp();
});
