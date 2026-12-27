/* Levels: every board in the story, in order. Positions are verified by test/levels.test.js. See CONTRACT.md. */
(function () {
  'use strict';

  const list = [
    // ------------------------------------------------------------ prologue
    {
      id: 'p1', title: 'One winning move', kind: 'puzzle', gift: 'forced',
      fen: 'rnb2b1r/ppk2ppp/2p5/4q1B1/4n3/8/PPP2PPP/2KR1BNR w - - 0 1',
      brief: 'I don’t know any of the rules yet. But one piece is glowing, and so is one square. I’ll tap the piece, then tap the square.',
      hints: ['The glowing piece is on g5.', 'Tap the piece on g5, then the square d8, next to the black king.'],
      win: 'I moved the glowing piece next to their king, and everyone in the room stopped talking.',
      line: ['g5d8'], anyMate: true
    },

    // ------------------------------------------------------------ chapter 1
    {
      id: 'c1_rook', title: 'The rook', kind: 'explore', gift: 'normal',
      fen: '5/5/5/5/R4', clues: ['a5', 'd5'], exit: 'd2', solution: ['a1a5', 'a5d5', 'd5d2'], par: 3,
      brief: 'Move the rook to collect both clues. Then go to the exit.',
      teach: {
        title: 'How the rook moves', piece: 'R',
        text: 'A rook moves in a straight line, as far as it likes: forwards, backwards or sideways. It can’t move diagonally. Every square has a name, made of a letter and a number. The rook starts on a1. This is a small practice board. A real one is eight squares by eight.'
      },
      hints: ['The rook only moves in straight lines. One clue is straight up from where it starts.', 'Go up to a5, across to d5, then down to d2.'],
      win: 'I got both clues. The rook goes in straight lines, as far as it likes.'
    },
    {
      id: 'c1_rookwalls', title: 'Going round walls', kind: 'explore', gift: 'normal',
      fen: '#2#1/2##1/#4/5/#R1#1', clues: ['e1', 'e3'], exit: 'c3', solution: ['b1b2', 'b2e2', 'e2e1', 'e1e3', 'e3c3'], par: 5,
      brief: 'This board has walls, and the rook can’t go through them. Collect both clues, then finish on c3.',
      teach: {
        title: 'Blocked squares', piece: 'R',
        text: 'A rook can’t move through a wall or through another piece. It has to stop before it. If the way is blocked, you can often go round in two moves. Real chessboards don’t have walls. They’re only here for practice.'
      },
      hints: ['There’s a wall between the rook and e1. Look for a row with no walls in it.', 'Go up to b2, then across to e2. Both clues are in that last column.'],
      win: 'The walls were in the way, so I went round them.'
    },
    {
      id: 'c1_bishop', title: 'The bishop', kind: 'explore', gift: 'normal',
      fen: '5/5/5/5/2B2', clues: ['e3', 'c5', 'a3'], exit: 'b2', solution: ['c1e3', 'e3c5', 'c5a3', 'a3b2'], par: 4,
      brief: 'Move the bishop to collect all three clues. Then go to the exit.',
      teach: {
        title: 'How the bishop moves', piece: 'B',
        text: 'A bishop moves diagonally, as far as it likes, in any direction. Like the rook, it can’t move through walls or other pieces.'
      },
      hints: ['The bishop can already reach two of the clues from c1, one on each side.', 'Go to e3, then c5, then a3, then b2.'],
      win: 'I got all three. The bishop only ever moves diagonally.'
    },
    {
      id: 'c1_bishopcolors', title: 'Two bishops', kind: 'explore', gift: 'normal',
      fen: '5/5/5/5/1BB2', clues: ['a3', 'd4', 'd3', 'b5'], solution: ['b1d3', 'c1a3', 'a3c5', 'd3b5', 'c5d4'], par: 5,
      brief: 'There are two bishops and four clues. Neither bishop can reach every clue. Work out which bishop should collect which ones.',
      teach: {
        title: 'Bishops stay on one colour', piece: 'B',
        text: 'Diagonal squares are always the same colour. So a bishop that starts on a dark square can only ever reach dark squares, and one that starts on a light square stays on light ones. In a real game you start with one of each.'
      },
      hints: ['Look at the colours. The bishop on b1 is on a light square, and two of the clues are on light squares.', 'The b1 bishop collects d3 and b5. The c1 bishop collects a3, then goes through c5 to d4.'],
      win: 'One bishop collected the clues on light squares, and the other collected the ones on dark squares.'
    },
    {
      id: 'c1_traps', title: 'Safe squares', kind: 'explore', gift: 'normal',
      fen: '6/6/2b3/6/6/R5', clues: ['f6'], exit: 'f3', enemiesCapturable: false, solution: ['a1b1', 'b1b6', 'b6f6', 'f6f3'], par: 4,
      brief: 'There’s a black bishop on c4. Collect the clue and get to the exit without stopping on any square it can reach. You can’t capture it on this board.',
      teach: {
        title: 'Attacked squares', piece: 'B',
        text: 'The black pieces move in the same way as yours. If a black piece could move to a square, that square is attacked. If you stop there, your piece can be captured. You can slide across an attacked square safely, as long as you don’t stop on it.'
      },
      hints: ['The corners a6 and f1 both look useful, but the bishop attacks them both. Follow its diagonals and see.', 'Start with a small move to b1. Then go up to b6, across to f6, and down to f3.'],
      win: 'The bishop was watching both corners, so I found another way round.'
    },
    {
      id: 'c1_exam', title: 'Placement exam', kind: 'explore', gift: 'silent',
      fen: '6/6/5#/1#4/1#1b1B/2r#1R', clues: ['b6', 'e4'], exit: 'd6', enemiesCapturable: false,
      solution: ['f2b6', 'f1f2', 'f2e2', 'e2e4', 'e4e6', 'e6d6'], par: 6,
      brief: 'This is my exam, and the Gift isn’t helping. I have a rook and a bishop. Collect both clues, then move either piece to d6. Don’t stop on a square that a black piece attacks.',
      hints: ['For each clue, ask which of my pieces could reach it. Start with the long diagonal from f2.', 'Move the bishop from f2 to b6. Then the rook goes to f2, e2, e4, e6 and d6. Don’t stop on e1, because the bishop on d2 attacks it.'],
      win: 'I did it without the Gift. I checked every square before I moved.'
    },

    // ------------------------------------------------------------ chapter 2
    {
      id: 'c2_knight', title: 'The knight', kind: 'explore', gift: 'normal',
      fen: '5/5/5/5/N4', clues: ['c2', 'd4', 'b5'], exit: 'a3', solution: ['a1c2', 'c2d4', 'd4b5', 'b5a3'], par: 4,
      brief: 'This is the piece I’ve carried in my pocket for twelve years. Move the knight to collect all three clues, then go to the exit.',
      teach: {
        title: 'How the knight moves', piece: 'N',
        text: 'A knight moves in an L shape: two squares in a straight line, then one square to the side. It’s the piece that looks like a horse. If it starts on a light square it lands on a dark one, and the other way round.'
      },
      hints: ['Count two squares in a straight line, then one to the side. From a1 there are only two squares it can go to, and one has a clue on it.', 'Go to c2, then d4, then b5, then a3.'],
      win: 'Two squares in a line, then one to the side. Now I know how my horse moves.'
    },
    {
      id: 'c2_walls', title: 'Jumping over walls', kind: 'explore', gift: 'normal',
      fen: '#1#2/2##1/3##/#1#2/N##2', clues: ['c3', 'e4'], exit: 'd5', solution: ['a1b3', 'b3d2', 'd2e4', 'e4c3', 'c3d5'], par: 5,
      brief: 'There are walls everywhere, but a knight can jump over them. Collect both clues, then go to d5.',
      teach: {
        title: 'Knights can jump', piece: 'N',
        text: 'The knight is the only piece that can jump over things. Walls and other pieces don’t block it. All that matters is the square it lands on. That square can’t be a wall, or have one of your own pieces on it.'
      },
      hints: ['Don’t worry about the walls in between. Only look at where the knight would land. From a1 there’s just one square it can go to.', 'Go to b3, then d2, then e4, then c3, then d5.'],
      win: 'A rook would have been stuck in there. The knight jumped straight over the walls.'
    },
    {
      id: 'c2_curfew', title: 'In the dark', kind: 'explore', gift: 'normal', fog: true,
      fen: '1b4/6/6/6/#5/N#r3', clues: ['b3', 'd2'], exit: 'b2', enemiesCapturable: false,
      solution: ['a1b3', 'b3d2', 'd2f3', 'f3e5', 'e5d3', 'd3b2'], par: 6,
      brief: 'The lamps are out, so I can’t see the whole board. There’s a black bishop on b6 and a black rook on c1. Collect both clues, then go to b2 without being caught.',
      teach: {
        title: 'Playing in the dark',
        text: 'On this board you can only see the squares your own pieces are on, or could move to. Black pieces can be hiding in the dark, and they can still capture you. Normal chess doesn’t have this rule. It’s just for sneaking around Blackmere at night.'
      },
      hints: ['After the second clue, the shortest way back goes through c4. But the rook on c1 attacks every square in that column that it can reach.', 'Go to b3, then d2. Then take the longer way: f3, e5, d3 and b2.'],
      win: 'The long way was the safe way. Nobody saw me.'
    },
    {
      id: 'c2_capture', title: 'Capturing the guards', kind: 'explore', gift: 'normal', goal: 'capture', enemiesCapturable: true,
      fen: '1#1b1#/4r1/6/3b1#/4#1/1#N3', solution: ['c1d3', 'd3b2', 'b2c4', 'c4d6', 'd6c4', 'c4e5'], par: 6,
      brief: 'There are three guards outside the study. Capture all of them with the knight. Be careful: some guards protect each other.',
      teach: {
        title: 'Capturing', piece: 'N',
        text: 'To capture a black piece, move onto its square. It’s taken off the board and your piece stays there. But first check whether another black piece attacks that square. If one does, the piece you want is protected, and yours could be captured in return.'
      },
      hints: ['The bishop on d6 is protecting the rook on e5. So which of those two should I capture first?', 'Capture on d3. Then go b2, c4, and capture the bishop on d6. Now the rook on e5 isn’t protected. Go back to c4 and capture it.'],
      win: 'I captured the bishop that was protecting the rook. After that, the rook was safe to capture.'
    },
    {
      id: 'c2_door', title: 'The study door', kind: 'explore', gift: 'normal', fog: true, enemiesCapturable: true,
      fen: '1##b2/#3#1/4#1/6/Nn#1R1/3#2', clues: ['a6', 'f2'], exit: 'd4',
      solution: ['e2f2', 'f2f6', 'f6d6', 'a2b4', 'b4a6', 'd6d4'], par: 6,
      brief: 'I have a knight and a rook, and it’s dark. Collect both clues, then move either piece to the study door on d4. There’s a black bishop on d6 and a black knight on b2.',
      hints: ['The rook is one square away from the clue on f2. The clue on a6 has walls round it, so the knight should get that one.', 'Move the rook to f2, then f6, then capture the bishop on d6. It isn’t protected. Then move the knight to b4 and a6, and the rook down to d4.'],
      win: 'The door opened. Now I just had to find the green book.'
    },

    // ------------------------------------------------------------ chapter 3
    {
      id: 'c3_queen', title: 'The queen', kind: 'explore', gift: 'normal',
      fen: '2#2#/1#1#2/6/1#2#1/4Q1/##4', clues: ['d1', 'a5', 'c3'], exit: 'd4', solution: ['e2d1', 'd1d2', 'd2a5', 'a5c3', 'c3d4'], par: 5,
      brief: 'Move the queen to collect all three clues, then go to d4. She can move in straight lines and diagonally.',
      teach: {
        title: 'How the queen moves', piece: 'Q',
        text: 'The queen can move like a rook or like a bishop: any distance, in a straight line or diagonally. She can’t jump over things. She’s your strongest piece, so take good care of her.'
      },
      hints: ['One clue is right next to the queen, diagonally. To reach a5, look for the long diagonal that leads to it.', 'Go to d1, then d2, then all the way along the diagonal to a5. Then go to c3 and d4.'],
      win: 'I got all three clues. The queen can go almost anywhere.'
    },
    {
      id: 'c3_pawn', title: 'The pawn', kind: 'explore', gift: 'normal', goal: 'capture', enemiesCapturable: true,
      fen: '6/2r1n1/6/1n4/P4P/6', solution: ['a2b3', 'f2f4', 'b3b4', 'b4c5', 'f4e5'], par: 5,
      brief: 'I have two pawns. Use them to capture all three black pieces. Pawns move forwards, but they capture diagonally.',
      teach: {
        title: 'How the pawn moves', piece: 'P',
        text: 'A pawn moves one square straight forward. The first time it moves, it can go two squares. It captures differently: one square diagonally forward. It can’t capture something straight in front of it, so that blocks it. Pawns never move backwards.'
      },
      hints: ['The pawn on a2 can capture something straight away, one square diagonally forward.', 'Capture on b3 with the a2 pawn. Move the f2 pawn two squares to f4, so that it can capture on e5. Move the other pawn to b4, then capture on c5.'],
      win: 'My two small pawns captured three bigger pieces.'
    },
    {
      id: 'c3_undercover', title: 'Turning into a queen', kind: 'explore', gift: 'normal', goal: 'promote', enemiesCapturable: true,
      fen: '6/2n3/5r/b4#/4P1/4#1', solution: ['e2e3', 'e3f4', 'f4f5', 'f5f6q'], par: 4,
      brief: 'Get this pawn to the far side of the board, and it can turn into a queen. Be careful of the rook on f4.',
      teach: {
        title: 'Promotion', piece: 'P',
        text: 'When a pawn reaches the far side of the board, it turns into a queen, rook, bishop or knight. You choose which. A queen is nearly always best, and you’re allowed to have more than one. This is called promotion.'
      },
      hints: ['Moving two squares to e4 is quicker, but the rook on f4 attacks that square. What could the pawn capture from e3?', 'Move one square to e3. Then capture the rook on f4 diagonally. After that, go straight up to f6.'],
      win: 'It went one square at a time, all the way across the board. Now it’s a queen.'
    },
    {
      id: 'c3_king', title: 'The king', kind: 'explore', gift: 'normal', enemiesCapturable: true,
      fen: '5b/1#4/4#1/6/K5/1r4', clues: ['c5'], exit: 'c6', solution: ['a2a3', 'a3a4', 'a4a5', 'a5b6', 'b6c5', 'c5c6'], par: 6,
      brief: 'Move the king to the clue on c5, then to c6. He can’t step onto a square that a black piece attacks. There’s a rook on b1 and a bishop on f6.',
      teach: {
        title: 'How the king moves', piece: 'K',
        text: 'The king moves one square in any direction. He’s never allowed to move onto an attacked square. The king is the most important piece, because if he’s trapped, you lose the game.'
      },
      hints: ['The rook on b1 attacks up the b column until something blocks it. There’s a wall on b5. Which square is safe behind that wall?', 'Go up the side: a3, a4, a5. The wall makes b6 safe. Then go to c5 and c6.'],
      win: 'He’s slow, but he got there safely.'
    },
    {
      id: 'c3_check', title: 'Check', kind: 'puzzle', gift: 'normal',
      fen: '6k1/ppp2ppp/2n5/8/4r3/3B4/PPP2PPP/R3K3 w - - 0 1',
      brief: 'The black rook on e4 is attacking my king. That’s called check, and I have to deal with it now. There are three ways to do it. Find the best one.',
      teach: {
        title: 'Check',
        text: 'When a king is attacked, it’s called check. You have to stop the attack on your very next move. There are three ways: move the king to a safe square, put another piece in between, or capture the attacker.'
      },
      hints: ['Moving the king would work, and so would blocking. But can one of my pieces capture the rook?', 'The bishop on d3 can capture the rook on e4. Nothing is protecting it.'],
      win: 'I captured the rook that was attacking my king. Now he’s safe, and I’ve won a rook too.',
      line: ['d3e4'],
      wrong: {
        d3e2: 'That blocks the check, so my king is safe. But the rook is still there. My bishop could have captured it instead.',
        e1d1: 'That gets my king out of check. But the rook is still on e4, and my bishop could have captured it for free.',
        e1d2: 'That gets my king out of check. But the rook is still on e4, and my bishop could have captured it for free.',
        e1f1: 'That gets my king out of check. But the rook is still on e4, and my bishop could have captured it for free.'
      }
    },
    {
      id: 'c3_trade', title: 'A good swap', kind: 'puzzle', gift: 'normal',
      fen: 'r2r2k1/pb3ppp/1pn5/6B1/8/2P5/PP3PPP/R2Q2K1 w - - 0 1',
      brief: 'The black rook on d8 is protected, so if I capture it, my piece will be captured in return. Two of my pieces could do it. Which one should I use?',
      teach: {
        title: 'What the pieces are worth',
        text: 'Players give each piece a number to show how useful it is. A pawn is 1, a knight or a bishop is 3, a rook is 5, and a queen is 9. The king doesn’t have a number, because you can’t play without him. If you give up a 3 to get a 5, that’s a good swap.'
      },
      hints: ['My queen and my bishop can both capture on d8. Whichever one I use will be captured. Which one is worth less?', 'Capture the rook on d8 with the bishop from g5. I give up 3 and get 5.'],
      win: 'I gave up a bishop, worth 3, and got a rook, worth 5. That’s a good swap.',
      line: ['g5d8'],
      wrong: { d1d8: 'That captures the rook, but then the other rook captures my queen. I’d give up 9 to get 5. The bishop is worth less, so I should use that.' }
    },
    {
      id: 'c3_baron', title: 'A trap for the Baron', kind: 'match', gift: 'normal', foe: 'baron', persona: 'greedy', goal: { type: 'capture', piece: 'Q' },
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      brief: 'We both have all our pieces. If I capture the Baron’s queen, I win the scoresheet. He captures anything he can, so I should offer him a piece on a square that I’m protecting.',
      teach: {
        title: 'Setting a trap',
        text: 'This is how every game starts, with all the pieces in their places. Move a middle pawn or two, so the others can come out. Then set your trap. If one of your pieces is protected, anything that captures it can be captured in return. If his queen captures your knight, and you capture her, you’ve given up 3 and got 9.'
      },
      hints: ['Start with a middle pawn, then bring out the knights and bishops. Before each move, check what he could capture. If it isn’t protected, he’ll take it.', 'Tap his queen to see which squares she attacks. Put a knight or a pawn on one of them, but only if another of my pieces protects that square. If she captures it, capture her.'],
      win: 'He couldn’t resist capturing, and I got his queen.'
    },

    // ------------------------------------------------------------ chapter 4
    {
      id: 'c4_mate1', title: 'Checkmate in one move', kind: 'puzzle', gift: 'normal',
      fen: '5rk1/5ppp/8/7Q/8/3B4/5PPP/6K1 w - - 0 1',
      brief: 'I can win in one move. The black king is on g8. My queen should attack him from a square where another of my pieces protects her.',
      teach: {
        title: 'Checkmate',
        text: 'Checkmate means the king is attacked and there’s no way to save him. He can’t move to a safe square, nothing can block the attack, and nothing can capture the attacker. That’s how you win a game of chess.'
      },
      hints: ['The queen can move right next to the king on two different squares. On which one is she protected?', 'The bishop on d3 protects h7. If the queen goes there, the king can’t capture her.'],
      win: 'The king couldn’t capture my queen, because the bishop was protecting her. And he had nowhere to go.',
      line: ['h5h7'], anyMate: true,
      wrong: {
        h5f7: 'Nothing of mine protects the queen on f7, so she can just be captured.',
        d3h7: 'That’s check, but the king can move to h8. The queen should go to h7, with the bishop protecting her.'
      }
    },
    {
      id: 'c4_mate2', title: 'Trapped behind his pawns', kind: 'puzzle', gift: 'normal',
      fen: '6k1/1b3ppp/1n6/8/8/8/5PPP/3R2K1 w - - 0 1',
      brief: 'I can win in one move. The black king has three of his own pawns in front of him. Where could he go if I attacked him?',
      teach: {
        title: 'Back-rank mate',
        text: 'A king with his own pawns in front of him can’t move forwards. If a rook or queen attacks him along the back row, he may have no way out. This is called a back-rank mate. (Rank is another word for row.) Watch out for it against your own king too.'
      },
      hints: ['His own pawns stop him from moving forwards. So I should attack him along the row he’s on.', 'Move the rook from d1 all the way up to d8.'],
      win: 'His own pawns were in the way, so he couldn’t escape.',
      line: ['d1d8'], anyMate: true
    },
    {
      id: 'c4_mate3', title: 'Checkmate with two rooks', kind: 'puzzle', gift: 'normal',
      fen: '8/4k3/R7/8/8/8/8/1R4K1 w - - 0 1',
      brief: 'I can win in two moves. The rook on a6 stops the king from crossing the sixth row. How can the other rook help?',
      teach: {
        title: 'Two rooks working together', piece: 'R',
        text: 'One rook controls a row, so the king can’t cross it. The other rook gives check on the next row, so the king has to move back. Then the rooks swap jobs. If you keep doing this, the king reaches the edge of the board and it’s checkmate.'
      },
      hints: ['Leave the a6 rook where it is, so the king can’t come forward. Use the other rook to give check on the seventh row.', 'Move the b1 rook to b7. That’s check, so the king moves back to the edge. Then move the a6 rook to a8.'],
      win: 'One rook stopped the king from coming forward, and the other one gave check. They worked as a team.',
      line: ['b1b7', 'e7e8', 'a6a8'], anyMate: true,
      wrong: { a6a7: 'If this rook moves, the king can come forward again. Leave it on the sixth row, and give check with the other rook first.' }
    },
    {
      id: 'c4_stalemate', title: 'Careful, stalemate!', kind: 'puzzle', gift: 'normal',
      fen: 'k7/2K5/1p6/8/8/4Q3/8/8 w - - 0 1',
      brief: 'I could capture the pawn on b6. But would the black king be able to move after that? There’s a different move that wins straight away. Find it.',
      teach: {
        title: 'Stalemate',
        text: 'If a player isn’t in check but has no legal move, the game stops and nobody wins. It’s called stalemate, and it counts as a draw. When you’re winning, check that the other player will still be able to move, unless your move is checkmate.'
      },
      hints: ['The king can’t move anywhere already, because my own king is in the way. So don’t capture his last pawn. Give check instead.', 'My king is guarding b7 and b8. Move the queen along the row to a3, so that she attacks the king up the a column.'],
      win: 'He couldn’t move and he was in check, so it’s checkmate. If he hadn’t been in check, it would have been a draw.',
      line: ['e3a3'], anyMate: true,
      wrong: { e3b6: 'Now the black king isn’t in check, but he can’t move anywhere. That’s stalemate. The game is a draw, even though I was winning.' }
    },
    {
      id: 'c4_ladder', title: 'Practice with Felix', kind: 'match', gift: 'normal', foe: 'felix', persona: 'solid', goal: { type: 'mate' },
      fen: '8/8/8/3k4/8/8/8/RR4K1 w - - 0 1',
      brief: 'I have two rooks and a king. Felix only has a king. Use the rooks to push him back one row at a time, until it’s checkmate.',
      teach: {
        title: 'Keeping the rooks safe', piece: 'R',
        text: 'If the king comes close to one of your rooks, move that rook along the same row to the far side of the board. It still controls the row, and the king has a long way to walk. Don’t leave a rook next to the king unless it’s protected.'
      },
      hints: ['Start by putting a rook on the fourth row. Then the king can’t come down past it.', 'Next, use the other rook to give check on the row the king is on. Keep swapping jobs. If he gets close to a rook, move it to the other side.'],
      win: 'That’s checkmate! Felix said I’d got the hang of it.'
    },
    {
      id: 'c4_twins', title: 'Playing the twins', kind: 'match', gift: 'normal', foe: 'twins', persona: 'twins', goal: { type: 'mate' },
      fen: 'r3k2r/8/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',
      brief: 'The twins have a king and two rooks. I have all of my pieces. If I get checkmate, I can look through their box of receipts.',
      teach: {
        title: 'Playing with extra pieces',
        text: 'Sometimes one side starts with fewer pieces, to make it a fairer game. The twins only have a king and two rooks, but rooks are fast, and they’ll capture anything you leave unprotected. So before each move, check which rows and columns they’re attacking. Capture the rooks if you can. Then use your extra pieces to trap the king.'
      },
      hints: ['Move a middle pawn two squares, so that the other pieces can come out. Then look for a rook that isn’t protected.', 'Try to give check and attack a rook at the same time. Once the rooks are gone, a pawn can cross the board and turn into another queen.'],
      win: 'Checkmate! The twins both said “well played” at exactly the same time.'
    },

    // ------------------------------------------------------------ chapter 5
    {
      id: 'c5_fork1', title: 'Two at once', kind: 'puzzle', gift: 'normal',
      fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1',
      brief: 'The black king is on g8 and the black queen is on c8. Find a move for my knight that attacks both of them at once.',
      teach: {
        title: 'The fork', piece: 'N',
        text: 'When one piece attacks two things at the same time, it’s called a fork. The other player can only move one of them, so you can usually capture the other. If one of them is the king, he has to be moved first.'
      },
      hints: ['Look for a square where the knight could reach the king and the queen on its next move.', 'Move the knight from d5 to e7. That’s check, so the king has to move. Then capture the queen on c8.'],
      win: 'The king had to move, so they couldn’t save the queen. That was my first fork!',
      line: ['d5e7', 'g8f8', 'e7c8'],
      wrong: {
        d5f6: 'That’s check, but the pawn on g7 can capture my knight. It doesn’t attack the queen, either.',
        d5b6: 'That attacks the queen, but she can just move away. Find a square that attacks the king as well.'
      }
    },
    {
      id: 'c5_fork2', title: 'A fork with a pawn', kind: 'puzzle', gift: 'normal',
      fen: '4k3/pp3ppp/3r1n2/8/3PP3/2P2P2/PP2N1PP/6K1 w - - 0 1',
      brief: 'There’s a black rook on d6 and a black knight on f6. Can one of my pawns attack them both?',
      teach: {
        title: 'Pawns can fork too', piece: 'P',
        text: 'A pawn attacks the two squares diagonally in front of it. If there’s a bigger piece on each of them, that’s a fork. It works well because a pawn is only worth 1. Even if you lose the pawn, you’ll have won something better.'
      },
      hints: ['Which pawn could move forward so that it attacks a piece on each side?', 'Move the pawn from e4 to e5. It attacks d6 and f6, and nothing can capture it.'],
      win: 'They could only save one of them, so I got the other. And I did it with a pawn!',
      line: ['e4e5', 'd6d7', 'e5f6']
    },
    {
      id: 'c5_pin1', title: 'Pinning the queen', kind: 'puzzle', gift: 'normal',
      fen: '4k3/pp1q1ppp/8/8/8/2N5/PPP1BPPP/6K1 w - - 0 1',
      brief: 'The black queen on d7 is on the same diagonal as her king. Can I attack her so that she can’t move out of the way?',
      teach: {
        title: 'The pin', piece: 'B',
        text: 'If a piece is standing between your attacker and its own king, it isn’t allowed to move away, because that would put the king in check. We say it’s pinned. Bishops, rooks and queens can pin pieces. A pinned piece can still move along the line of the attack.'
      },
      hints: ['Look at the diagonal that goes through d7 to the king on e8. The bishop should go there, on a square where it’s protected.', 'Move the bishop from e2 to b5. The knight on c3 protects it, so if the queen captures it, capture her.'],
      win: 'The queen couldn’t move away, because her king was behind her. So I won her for a bishop.',
      line: ['e2b5', 'd7b5', 'c3b5'],
      wrong: { e2g4: 'That attacks the queen, but it doesn’t pin her to the king. And nothing protects the bishop on g4, so she can just capture it.' }
    },
    {
      id: 'c5_pin2', title: 'Attacking a pinned piece', kind: 'puzzle', gift: 'normal',
      fen: '2b1k3/pp3ppp/2n5/1B6/3P4/8/PP3PPP/4N1K1 w - - 0 1',
      brief: 'My bishop is pinning the knight on c6, so it can’t move. Is there another piece I could attack it with?',
      teach: {
        title: 'Attack it again',
        text: 'A pinned piece can’t run away, so you have time to attack it with something else as well. A pawn is best. If a pawn captures a knight, it’s a good swap for you, even if the knight is protected.'
      },
      hints: ['If my bishop captures the knight now, I give up 3 to get 3. I can do better if I attack it with something worth less.', 'Move the pawn from d4 to d5. Now it attacks the knight, and it can capture it on the next move.'],
      win: 'The knight couldn’t move, so I had time to bring up a pawn and capture it.',
      line: ['d4d5', 'e8f8', 'd5c6'],
      wrong: { b5c6: 'That captures the knight, but then a pawn captures my bishop. That’s 3 for 3. The knight can’t move, so I have time to do something better.' }
    },
    {
      id: 'c5_disc1', title: 'A hidden attack', kind: 'puzzle', gift: 'normal',
      fen: '6k1/pp1q1ppp/8/8/8/3B4/PP3PPP/3R2K1 w - - 0 1',
      brief: 'My rook on d1 would attack the black queen, but my own bishop is in the way. Move the bishop somewhere that gives them another problem to deal with first.',
      teach: {
        title: 'Discovered attack',
        text: 'Sometimes when you move one piece, the piece behind it can suddenly attack something. This is called a discovered attack. It works best if the piece you move gives check, because the other player has to deal with that first.'
      },
      hints: ['If the bishop just moves away, the queen can capture my rook. So the bishop’s move has to be check.', 'Capture the pawn on h7 with the bishop. That’s check. When the king deals with it, capture the queen on d7 with the rook.'],
      win: 'They had to deal with the check, so my rook could capture the queen.',
      line: ['d3h7', 'g8h7', 'd1d7'],
      wrong: { d3b5: 'Now my bishop and my rook both attack the queen. But it isn’t check, so she has time to capture my rook on d1.' }
    },
    {
      id: 'c5_silent', title: 'Without the Gift', kind: 'puzzle', gift: 'silent',
      fen: '1b4k1/p2q1ppp/8/3N4/8/8/PP3PPP/2R3K1 w - - 0 1',
      brief: 'Professor Marchetti set this one up for me, and the Gift won’t help. The black queen is attacking my knight. I’d like to fork the king and queen, but the queen is on the wrong square. Can I make her move?',
      hints: ['From e7, my knight would attack g8 and c8. The king is already on g8. How could I get the queen to go to c8?', 'Move the rook from c1 to c8. That’s check. If the queen captures it, move the knight to e7 and fork them both.'],
      win: 'I gave up my rook on purpose, so that I could fork the king and queen. And I worked it out without the Gift.',
      line: ['c1c8', 'd7c8', 'd5e7', 'g8f8', 'e7c8'],
      wrong: {
        d5e7: 'That’s the right square, but it’s too early. The queen is on d7, next to it, so she can capture my knight.',
        d5f6: 'That’s check, but the pawn on g7 can capture my knight.'
      }
    },
    {
      id: 'c5_cordelia', title: 'Playing Cordelia', kind: 'match', gift: 'normal', foe: 'cordelia', persona: 'aggressive', goal: { type: 'mate' },
      fen: 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      brief: 'If I win, I get the archive key. If I lose, my corkboard comes down. Cordelia is playing without her queen. She likes to attack, so before every move, check what she’s threatening.',
      teach: {
        title: 'A special pawn move', piece: 'P',
        text: 'If a pawn moves two squares and lands right next to an enemy pawn, that pawn can capture it as if it had only moved one square. You have to do it on the very next move. It’s called en passant, which is French for “in passing”. It doesn’t happen very often.'
      },
      hints: ['I have a queen and she doesn’t. If we swap equal pieces, that helps me.', 'Move pawns to e4 and d4, then bring out knights and bishops. Look for pieces that aren’t protected.'],
      win: 'Checkmate. She knew the first ten moves by heart. After that, we both had to think.'
    },

    // ------------------------------------------------------------ chapter 6
    {
      id: 'c6_castle', title: 'Castling', kind: 'puzzle', gift: 'normal',
      fen: '3k4/2p2ppp/8/8/8/8/1r3PPP/R3K2R w KQ - 0 1',
      brief: 'I want to move my king somewhere safe. I can castle on either side, but one side is much better. Which one?',
      teach: {
        title: 'How to castle', piece: 'K',
        text: 'Castling moves the king and a rook together. The king moves two squares towards the rook, and the rook goes to his other side. Neither can have moved before, and the squares between them must be empty. The king can’t be in check, or pass through or land on an attacked square.'
      },
      hints: ['After castling, one of the rooks could attack the black king on d8. Which one?', 'Move the king two squares left, from e1 to c1. The rook goes to d1 and gives check, and the king attacks the rook on b2.'],
      win: 'My king is safer, my rook is giving check, and I’m attacking their rook. That was all one move.',
      line: ['e1c1'],
      wrong: {
        e1g1: 'That’s castling, and my king is safe there. But if I castle on the other side, my rook gives check and my king attacks the rook on b2.',
        a1d1: 'That’s check, but my king is still in the middle, and I’m not attacking the rook on b2. I can do all of that if I castle.',
        a1a8: 'That’s check, but their king can just move forward. My king is still in the middle, too.'
      }
    },
    {
      id: 'c6_opening', title: 'Starting a game', kind: 'puzzle', gift: 'normal',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      brief: 'Felix showed me a good way to start a game, in four moves. Move the pawn in front of the king two squares, to e4. Then the knight to f3, the bishop to c4, and castle.',
      teach: {
        title: 'The first few moves',
        text: 'Three things will help you at the start of a game. Move a pawn or two in the middle. Bring out your knights and bishops. Castle early, to keep your king safe. Don’t bring the queen out too soon, because smaller pieces can attack her.'
      },
      hints: ['The order is: middle pawn, knight, bishop, castle.', 'Move e2 to e4. Then g1 to f3. Then f1 to c4. Then castle by moving the king from e1 to g1.'],
      win: 'Four moves, and my king is safe and my pieces are ready to play.',
      line: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1'],
      wrong: {
        d2d4: 'That’s a good first move too. But this time I’m following Felix’s plan: e4, knight to f3, bishop to c4, castle.',
        c2c4: 'Lots of good players do that. But this time I’m following Felix’s plan: e4, knight to f3, bishop to c4, castle.',
        g1f3: 'The knight does go there, but not yet. First, move the pawn to e4.',
        b1c3: 'That’s a good square for a knight. But I need the other knight to move first, to f3, so that I can castle on that side.',
        f1c4: 'The bishop does go there, but not yet. First, move the knight to f3.',
        f1b5: 'That’s a good square for the bishop too. But in Felix’s plan it goes to c4.',
        d2d3: 'That’s a sensible move. But this time I’m following Felix’s plan: e4, knight to f3, bishop to c4, castle.',
        d1h5: 'If the queen comes out this early, smaller pieces can attack her. Move the knight to f3 first.',
        d1f3: 'The knight needs that square. And if the queen comes out this early, smaller pieces can attack her.'
      }
    },
    {
      id: 'c6_fog', title: 'In the archive', kind: 'explore', gift: 'normal', fog: true, enemiesCapturable: true,
      fen: '#5#1/#4##1/5##1/1n6/3##3/1#2#r1#/R1B1N#2/b5#1', clues: ['a5', 'b1', 'e5'], exit: 'c1',
      solution: ['a2a5', 'c2b1', 'e2c1', 'a5b5', 'b5e5'], par: 5,
      brief: 'It’s dark in the archive. I have a rook, a bishop and a knight. Collect the clues on a5, b1 and e5. One of my pieces has to be on the stairs, on c1, at the end.',
      hints: ['Give each piece one job. The rook can go up the a column, the bishop can reach b1, and the knight can jump to the stairs.', 'Move the rook to a5, the bishop to b1, and the knight to c1. Then capture the black knight on b5 with the rook. It isn’t protected. Then move the rook to e5.'],
      win: 'The label on the box said “Vale, T. Personal belongings. Not examined.” Nobody had ever looked inside.'
    },
    {
      id: 'c6_father1', title: 'Dad’s first problem', kind: 'puzzle', gift: 'normal',
      fen: '3r2k1/pb3ppp/1q6/8/8/2P5/PP2QPPP/4R1K1 w - - 0 1',
      brief: 'Checkmate in two moves. Dad said, “Don’t just look at the first move. Think about what he’ll have left after it.”',
      teach: {
        title: 'Checkmate in two',
        text: 'You make a move, they answer, and then you give checkmate. Look at checks first, because the other player has to answer them. Sometimes the best move gives up one of your pieces on purpose. This is called a sacrifice.'
      },
      hints: ['The king is stuck behind his pawns, and only one rook is guarding the back row. What if that rook had to move?', 'Move the queen from e2 to e8. The rook has to capture her. Then capture the rook on e8 with mine, and it’s checkmate.'],
      win: 'I gave up my queen, and then my rook gave checkmate. Dad laughed so loudly that the guard looked round.',
      line: ['e2e8', 'd8e8', 'e1e8'], anyMate: true
    },
    {
      id: 'c6_father2', title: 'Dad’s second problem', kind: 'puzzle', gift: 'normal',
      fen: 'r6k/p5pp/2b4N/8/2Q5/8/1q3PPP/6K1 w - - 0 1',
      brief: 'Checkmate in two moves again. Dad said, “This one’s my favourite. The first move looks like a mistake, but it isn’t.”',
      hints: ['From f7, my knight would attack the king in the corner. But he could escape to g8. How could I get one of his own pieces onto that square?', 'Move the queen from c4 to g8. The king can’t capture her, because the knight protects her. So the rook has to. Then move the knight to f7.'],
      win: 'His own pieces were all round him, so he couldn’t get away from my knight. I can see why it’s Dad’s favourite.',
      line: ['c4g8', 'a8g8', 'h6f7'], anyMate: true,
      wrong: { h6f7: 'That’s the right square, but it’s too early. The king can still escape to g8. I need one of his own pieces to be there first.' }
    },
    {
      id: 'c6_felix', title: 'A game with Felix', kind: 'match', gift: 'normal', foe: 'felix', persona: 'gentle', goal: { type: 'mate' }, allowDraw: true,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      brief: 'This is my first whole game, all the way to checkmate, with all the pieces on both sides. I’m White, so I go first.',
      teach: {
        title: 'Playing a whole game',
        text: 'Start with the middle pawns, the knights and bishops, and then castle. Before every move, ask two questions. What is their last move attacking? Is the square I’m moving to safe? A game can also end in a draw, and there’s nothing wrong with that.'
      },
      hints: ['If you’re not sure what to do, find a piece that hasn’t moved yet and bring it out.', 'Look for pieces that aren’t protected. If you’re ahead, swap pieces of the same value. If you’re a long way ahead, try to get a pawn to the far side.'],
      win: 'I’ve played a whole game of chess, from start to finish! Felix shook my hand.'
    },
    {
      id: 'c6_crane', title: 'Playing Mr Crane', kind: 'match', gift: 'normal', foe: 'crane', persona: 'cautious', goal: { type: 'mate' }, fog: true,
      fen: '3qkb1r/ppp1nppp/3p4/4p3/4P3/3P1N2/PPP1BPPP/RNBQ1RK1 w k - 0 1',
      brief: 'It’s dark again. I have a rook, a bishop and a knight more than Mr Crane does. Swap pieces when you can, and then look for checkmate.',
      teach: {
        title: 'A whole game in the dark',
        text: 'You can only see your own pieces and the squares they can reach. So if you move your pieces to the middle, you’ll see more of the board. You’ll still be told when you’re in check, even if you can’t see what’s attacking you.'
      },
      hints: ['The rook on a1 and the bishop on c1 haven’t moved yet. Bring them out, and you’ll see more of the board.', 'Swap pieces of the same value whenever you can. When he only has a few left, use your extra pieces to trap his king.'],
      win: 'Checkmate. He’d been so careful with all his other pieces that he’d left his king alone.'
    },

    // ------------------------------------------------------------ chapter 7
    {
      id: 'c7_warm', title: 'Practice with Cordelia', kind: 'puzzle', gift: 'normal',
      fen: '1q3r1k/pp2Nppp/8/7Q/8/5R2/5PPP/6K1 w - - 0 1',
      brief: 'Checkmate in two moves. Cordelia set this one up to help me practise.',
      hints: ['My knight on e7 is guarding g8 and g6. If the king were on the h column, where could he go?', 'Capture the pawn on h7 with the queen. The king has to capture her. Then move the rook from f3 to h3.'],
      win: 'I gave up my queen, and then the rook gave checkmate. Cordelia said, “Good. Do another one.”',
      line: ['h5h7', 'h8h7', 'f3h3'], anyMate: true,
      wrong: { f3h3: 'Now my queen and rook are both aiming at h7. But it isn’t check, so they have time to defend. Start with a move they have to answer.' }
    },
    {
      id: 'c7_false', title: 'The fastest way', kind: 'puzzle', gift: 'false', falseMove: 'd2h6',
      fen: '4r1k1/pp3p1p/5Pp1/b7/8/8/3Q1PPP/6K1 w - - 0 1',
      brief: 'The Gift is glowing brighter than it ever has. It’s showing me the queen going to h6. Then I could win on the next move.',
      hints: ['Before I follow the light, I should check what the other side can do. Where could the rook on e8 go? Which of my pieces is guarding my back row?', 'My queen on d2 is the only piece guarding e1. She can capture the bishop on a5, which isn’t protected, and still guard e1 from there.'],
      win: 'This time I didn’t follow the light. I checked for myself, and I found a better move.',
      line: ['d2a5', 'e8e1', 'a5e1'],
      wrong: { d2h6: 'I’d be one move away from winning. But my queen was guarding e1, and now she isn’t. The rook on e8 can go to e1, and that’s checkmate against me.' }
    },
    {
      id: 'c7_final', title: 'Playing Uncle Edmund', kind: 'match', gift: 'silent', foe: 'edmund', persona: 'stolen', goal: { type: 'mate' },
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      brief: 'Uncle Edmund’s first eight moves will be good, because they’re Dad’s. So keep my king safe and bring my pieces out. After move eight, he’ll have to think for himself.',
      hints: ['For eight moves, just play safely. Move the middle pawns, bring out knights and bishops, and castle.', 'After move eight, look for pieces that aren’t protected, and for forks and pins. If I’m ahead, I should swap pieces of the same value.'],
      win: 'Checkmate. I beat Uncle Edmund.'
    }
  ];

  const byId = {};
  list.forEach(l => { byId[l.id] = l; });
  globalThis.Levels = { byId, order: list.map(l => l.id) };
})();
