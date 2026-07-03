// 11 standard fielding position slots (percentages within the ground SVG,
// 0-100, center 50/50). Whichever 11 players are in the fielding XI get
// zipped onto these slots in order, then can be dragged anywhere afterwards.
export const STANDARD_FIELD_POSITIONS = [
  { position: 'WK', x: 50, y: 63 },
  { position: 'Bowler', x: 50, y: 41 },
  { position: 'Slip', x: 55, y: 61 },
  { position: 'Gully', x: 61, y: 57 },
  { position: 'Point', x: 78, y: 50 },
  { position: 'Cover', x: 68, y: 32 },
  { position: 'Mid-off', x: 56, y: 22 },
  { position: 'Mid-on', x: 44, y: 22 },
  { position: 'Mid-wicket', x: 30, y: 34 },
  { position: 'Square Leg', x: 22, y: 52 },
  { position: 'Fine Leg', x: 28, y: 72 },
]

// 15-player squads. ids are globally unique across both teams (Team A: 1-15,
// Team B: 101-115) so fielder positions / event history never collide.
export const TEAM_A_SQUAD = [
  { id: 1, name: 'A. Sharma', firstName: 'Aarav' },
  { id: 2, name: 'R. Iyer', firstName: 'Rohan' },
  { id: 3, name: 'K. Patel', firstName: 'Karan' },
  { id: 4, name: 'S. Verma', firstName: 'Sanjay' },
  { id: 5, name: 'M. Khan', firstName: 'Mohammed' },
  { id: 6, name: 'D. Rao', firstName: 'Deepak' },
  { id: 7, name: 'V. Nair', firstName: 'Vikram' },
  { id: 8, name: 'T. Singh', firstName: 'Tejas' },
  { id: 9, name: 'J. Reddy', firstName: 'Jaideep' },
  { id: 10, name: 'P. Joshi', firstName: 'Pranav' },
  { id: 11, name: 'H. Gupta', firstName: 'Harsh' },
  { id: 12, name: 'F. Ali', firstName: 'Farhan' },
  { id: 13, name: 'G. Mishra', firstName: 'Gaurav' },
  { id: 14, name: 'N. Pandey', firstName: 'Naveen' },
  { id: 15, name: 'Y. Ansari', firstName: 'Yusuf' },
]

export const TEAM_B_SQUAD = [
  { id: 101, name: 'V. Chauhan', firstName: 'Vihaan' },
  { id: 102, name: 'A. Malhotra', firstName: 'Aditya' },
  { id: 103, name: 'I. Bose', firstName: 'Ishaan' },
  { id: 104, name: 'K. Menon', firstName: 'Kabir' },
  { id: 105, name: 'A. Pillai', firstName: 'Aryan' },
  { id: 106, name: 'Y. Kulkarni', firstName: 'Yash' },
  { id: 107, name: 'D. Bhatt', firstName: 'Dhruv' },
  { id: 108, name: 'R. Saxena', firstName: 'Rudra' },
  { id: 109, name: 'A. Chatterjee', firstName: 'Arjun' },
  { id: 110, name: 'K. Bansal', firstName: 'Kunal' },
  { id: 111, name: 'N. Trivedi', firstName: 'Nikhil' },
  { id: 112, name: 'M. Agarwal', firstName: 'Manav' },
  { id: 113, name: 'R. Kapoor', firstName: 'Ritvik' },
  { id: 114, name: 'S. Dutta', firstName: 'Siddharth' },
  { id: 115, name: 'O. Shetty', firstName: 'Omkar' },
]

export function fielderBadge(fielder) {
  return fielder.firstName.slice(0, 3).toUpperCase()
}

// Zips a fielding XI (11 player ids, in batting-order-ish selection order)
// onto the standard position slots, applying any saved custom positions.
export function buildFieldingXI(squad, xiIds, savedPositions) {
  return xiIds.map((id, index) => {
    const player = squad.find((p) => p.id === id)
    const slot = STANDARD_FIELD_POSITIONS[index] ?? STANDARD_FIELD_POSITIONS[0]
    return { ...player, position: slot.position, defaultX: slot.x, defaultY: slot.y }
  })
}
