import jsPDF from "jspdf";

interface Session {
  time: string;
  title: string;
  duration: string;
  type: string;
  description?: string;
  speaker?: string;
}

interface ActivationStation {
  name: string;
  description: string;
}

const schedule: Session[] = [
  { time: "9:00 AM", title: "Registration and Networking", duration: "15 mins", type: "open", description: "Check-in, collect materials, and connect with fellow attendees" },
  { time: "9:15 AM", title: "Opening/Welcome Remarks", duration: "15 mins", type: "plenary", description: "Welcome to Future Force: Marketplace Impact 2026" },
  { time: "9:30 AM", title: "Break and Networking", duration: "15 mins", type: "open", description: "Light refreshments and networking opportunity" },
  { time: "9:50 AM", title: "KEYNOTE 1: Carriers of Divine Burden", duration: "50 mins", type: "plenary", speaker: "Joshua Akinbanjo - Chief Executive, Global Brand Marketing", description: "Your Marketplace Calling in the AI Age" },
  { time: "10:50 AM", title: "BREAKOUT SESSION: Territory Mapping", duration: "30 mins", type: "huddle", description: "Burden Discovery & 30-Day Activation Planning" },
  { time: "11:20 AM", title: "KEYNOTE 2: Equipped for Evolution", duration: "50 mins", type: "plenary", speaker: "Uwa Michael-Okafor - Group CHRO, Capital Sage Group", description: "Thriving in the Digital Marketplace" },
  { time: "12:30 PM", title: "LUNCH BREAK WITH ACTIVATION STATIONS", duration: "30 mins", type: "multitrack", description: "Enjoy lunch while visiting our interactive activation stations" },
  { time: "1:00 PM", title: "PANEL: Navigating the Marketplace", duration: "80 mins", type: "panel", speaker: "Joshua Akinbanjo, Dotun Oyawoye, James Awojobi, Uwa Michael-Okafor", description: "Industry leaders share practical wisdom for faith-driven professionals" },
  { time: "2:20 PM", title: "Spoken Word Performance", duration: "15 mins", type: "performance", description: "A powerful artistic expression celebrating marketplace calling" },
  { time: "2:40 PM", title: "Closing Remarks & Community Activation", duration: "50 mins", type: "plenary", description: "Commission, community formation, and next steps" },
  { time: "4:00 PM", title: "SHARP CLOSE", duration: "-", type: "open", description: "Event concludes - See you for Enthronement Sunday!" },
];

const activationStations: ActivationStation[] = [
  { name: "Speed Networking", description: "Structured 5-minute sessions to connect with professionals across industries" },
  { name: "Business Pitch Competition", description: "Present your business idea and receive feedback from industry experts" },
  { name: "LinkedIn Optimization Lab", description: "Get your LinkedIn profile reviewed and optimized by professionals" },
  { name: "CAC Registration Support", description: "Get help registering your business with the Corporate Affairs Commission" },
  { name: "Books, Resources & Mentorship", description: "Access curated resources and sign up for ongoing mentorship" },
];

// Brand colors (converted from HSL to RGB)
const colors = {
  lime: { r: 154, g: 234, b: 0 },        // #9AEA00
  purple: { r: 83, g: 62, b: 229 },       // #533EE5
  darkBg: { r: 15, g: 15, b: 20 },        // Dark background
  cardBg: { r: 25, g: 25, b: 35 },        // Card background
  text: { r: 255, g: 255, b: 255 },       // White text
  mutedText: { r: 160, g: 160, b: 175 },  // Muted text
  blue: { r: 96, g: 165, b: 250 },        // Blue accent
  pink: { r: 255, g: 90, b: 157 },        // Pink accent
};

export const generateAgendaPDF = () => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPos = 0;

  // Helper function to add a new page if needed
  const checkNewPage = (requiredSpace: number) => {
    if (yPos + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPos = margin;
      // Add header on new page
      doc.setFillColor(colors.darkBg.r, colors.darkBg.g, colors.darkBg.b);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
      return true;
    }
    return false;
  };

  // ===== PAGE 1: COVER =====
  // Dark background
  doc.setFillColor(colors.darkBg.r, colors.darkBg.g, colors.darkBg.b);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Decorative gradient bar at top
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.rect(0, 0, pageWidth, 4, "F");

  // Event badge
  yPos = 40;
  doc.setFillColor(colors.purple.r, colors.purple.g, colors.purple.b, 0.2);
  doc.roundedRect(pageWidth / 2 - 35, yPos, 70, 8, 4, 4, "F");
  doc.setTextColor(colors.purple.r, colors.purple.g, colors.purple.b);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("CAREER CONFERENCE 2026", pageWidth / 2, yPos + 5.5, { align: "center" });

  // Main title
  yPos += 25;
  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(32);
  doc.setFont("helvetica", "bold");
  doc.text("PROGRAM", pageWidth / 2, yPos, { align: "center" });
  yPos += 14;
  doc.setTextColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.text("AGENDA", pageWidth / 2, yPos, { align: "center" });

  // Event name
  yPos += 20;
  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text("Future Force: Marketplace Impact", pageWidth / 2, yPos, { align: "center" });

  // Theme
  yPos += 10;
  doc.setTextColor(colors.purple.r, colors.purple.g, colors.purple.b);
  doc.setFontSize(11);
  doc.setFont("helvetica", "italic");
  doc.text('"Empowered to Lead, Equipped to Succeed"', pageWidth / 2, yPos, { align: "center" });

  // Date and time box
  yPos += 25;
  doc.setFillColor(colors.cardBg.r, colors.cardBg.g, colors.cardBg.b);
  doc.roundedRect(margin, yPos, pageWidth - margin * 2, 35, 5, 5, "F");

  doc.setTextColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("DATE", margin + 25, yPos + 12, { align: "center" });
  doc.text("TIME", pageWidth / 2, yPos + 12, { align: "center" });
  doc.text("VENUE", pageWidth - margin - 25, yPos + 12, { align: "center" });

  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Saturday, 24th Jan 2026", margin + 25, yPos + 24, { align: "center" });
  doc.text("9:00 AM - 4:00 PM", pageWidth / 2, yPos + 24, { align: "center" });
  doc.text("Maryland, Lagos", pageWidth - margin - 25, yPos + 24, { align: "center" });

  // Decorative line
  yPos += 50;
  doc.setDrawColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.setLineWidth(0.5);
  doc.line(margin + 30, yPos, pageWidth - margin - 30, yPos);

  // The Discovery branding
  yPos += 20;
  doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
  doc.setFontSize(10);
  doc.text("Presented by", pageWidth / 2, yPos, { align: "center" });
  yPos += 8;
  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("THE DISCOVERY", pageWidth / 2, yPos, { align: "center" });
  yPos += 6;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
  doc.text("Raising Kingdom Ambassadors for the Marketplace", pageWidth / 2, yPos, { align: "center" });

  // Footer decoration
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.rect(0, pageHeight - 4, pageWidth, 4, "F");

  // ===== PAGE 2: SCHEDULE =====
  doc.addPage();
  doc.setFillColor(colors.darkBg.r, colors.darkBg.g, colors.darkBg.b);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Lime bar at top
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.rect(0, 0, pageWidth, 4, "F");

  yPos = 20;
  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("CONFERENCE", pageWidth / 2, yPos, { align: "center" });
  yPos += 9;
  doc.setTextColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.text("SCHEDULE", pageWidth / 2, yPos, { align: "center" });

  yPos += 15;

  // Schedule items
  schedule.forEach((session) => {
    checkNewPage(28);

    // Session card background
    doc.setFillColor(colors.cardBg.r, colors.cardBg.g, colors.cardBg.b);
    doc.roundedRect(margin, yPos, pageWidth - margin * 2, 22, 3, 3, "F");

    // Type indicator color
    let typeColor = colors.mutedText;
    if (session.type === "plenary") typeColor = colors.lime;
    else if (session.type === "huddle") typeColor = colors.purple;
    else if (session.type === "panel") typeColor = colors.blue;
    else if (session.type === "multitrack") typeColor = colors.pink;
    else if (session.type === "performance") typeColor = colors.pink;

    // Left accent bar
    doc.setFillColor(typeColor.r, typeColor.g, typeColor.b);
    doc.rect(margin, yPos, 3, 22, "F");

    // Time
    doc.setTextColor(typeColor.r, typeColor.g, typeColor.b);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(session.time, margin + 8, yPos + 7);

    // Duration badge
    doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text(session.duration, margin + 8, yPos + 13);

    // Title
    doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const titleLines = doc.splitTextToSize(session.title, 100);
    doc.text(titleLines[0], margin + 35, yPos + 7);

    // Description
    if (session.description) {
      doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      const descLines = doc.splitTextToSize(session.description, 120);
      doc.text(descLines[0], margin + 35, yPos + 14);
    }

    // Speaker if exists
    if (session.speaker) {
      doc.setTextColor(colors.lime.r, colors.lime.g, colors.lime.b);
      doc.setFontSize(7);
      doc.text(session.speaker, margin + 35, yPos + 19);
    }

    yPos += 26;
  });

  // ===== PAGE 3: ACTIVATION STATIONS =====
  doc.addPage();
  doc.setFillColor(colors.darkBg.r, colors.darkBg.g, colors.darkBg.b);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // Lime bar at top
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.rect(0, 0, pageWidth, 4, "F");

  yPos = 20;
  doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("ACTIVATION", pageWidth / 2, yPos, { align: "center" });
  yPos += 9;
  doc.setTextColor(colors.purple.r, colors.purple.g, colors.purple.b);
  doc.text("STATIONS", pageWidth / 2, yPos, { align: "center" });

  yPos += 8;
  doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.text("Available during Lunch Break (12:30 PM - 1:00 PM)", pageWidth / 2, yPos, { align: "center" });

  yPos += 15;

  activationStations.forEach((station, index) => {
    // Station card
    doc.setFillColor(colors.cardBg.r, colors.cardBg.g, colors.cardBg.b);
    doc.roundedRect(margin, yPos, pageWidth - margin * 2, 28, 4, 4, "F");

    // Number badge
    doc.setFillColor(colors.purple.r, colors.purple.g, colors.purple.b);
    doc.circle(margin + 12, yPos + 14, 8, "F");
    doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(String(index + 1), margin + 12, yPos + 17, { align: "center" });

    // Station name
    doc.setTextColor(colors.text.r, colors.text.g, colors.text.b);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(station.name, margin + 28, yPos + 11);

    // Description
    doc.setTextColor(colors.mutedText.r, colors.mutedText.g, colors.mutedText.b);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    const descLines = doc.splitTextToSize(station.description, 140);
    doc.text(descLines[0], margin + 28, yPos + 20);

    yPos += 32;
  });

  // Call to action
  yPos += 15;
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.roundedRect(margin, yPos, pageWidth - margin * 2, 30, 5, 5, "F");

  doc.setTextColor(colors.darkBg.r, colors.darkBg.g, colors.darkBg.b);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Ready to Transform Your Career?", pageWidth / 2, yPos + 12, { align: "center" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Register at: thediscoverychurch.lovable.app/anniversary", pageWidth / 2, yPos + 22, { align: "center" });

  // Footer
  doc.setFillColor(colors.lime.r, colors.lime.g, colors.lime.b);
  doc.rect(0, pageHeight - 4, pageWidth, 4, "F");

  // Save the PDF
  doc.save("Future-Force-Program-Agenda-2026.pdf");
};
