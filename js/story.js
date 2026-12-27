(function () {
  'use strict';

  // Line helpers. S = spoken, N = narration ({name}'s own case notes), D = change of place, E = evidence, A = question.
  const S = (who, mood, text) => ({ who, mood, text });
  const N = (narr) => ({ narr });
  const D = (bg) => ({ bg });
  const E = (evidence) => ({ evidence });
  const A = (ask, ...options) => ({ ask, options });
  const O = (text, ...reply) => ({ text, reply });
  const YES = (text, ...reply) => ({ text, reply, correct: true });

  const scenes = {

    // ------------------------------------------------------------ Prologue

    pro_attic: { bg: 'attic', music: 'calm', lines: [
      N('I’ve lived in my uncle’s house since I was four. My cousins, Cordelia and Felix, have bedrooms on the first floor. Mine is up here, in the attic.'),
      N('They go to Blackmere Academy, a boarding school for chess. They’re only home for the holidays. I go to the school in the village, and I help run the house.'),
      N('I don’t play chess. I asked Uncle Edmund to teach me once, when I was seven. He said it would be a waste of an afternoon.'),
      N('He told me my father works abroad and can’t visit. I used to ask when he was coming home. After a few years I stopped asking.'),
      N('I have one thing that belonged to him. It’s a small wooden horse, the kind from a chess set. Three words are carved underneath: “Caïssa, show me.”'),
      N('I don’t know who Caïssa is. But I carry the horse everywhere.'),
      S('felix', 'neutral', '{name}? Are you up there? Father’s asking for you. There’s a visitor coming, one of our teachers from Blackmere.'),
      S('hero', 'surprised', 'A teacher? In the holidays? Are you in trouble?'),
      S('felix', 'happy', 'I don’t think so. She said she wanted to meet the family. Father’s been rearranging the sitting room for an hour. I think he’s nervous.'),
      S('hero', 'happy', 'All right. Tell him I’m coming down.')
    ] },

    pro_visit: { bg: 'parlour', music: 'mystery', lines: [
      S('edmund', 'neutral', 'Ah, {name}. Pour the tea, please, and then you can go back upstairs. Professor Marchetti is here to talk about chess.'),
      S('marchetti', 'happy', 'Hello, {name}. You don’t have to rush off on my account.'),
      N('The professor and my uncle were in the middle of a game. He’s famous for chess. He wrote a book called The Vale Method, and people still stop him in the street about it.'),
      N('He played his first eight moves quickly, hardly looking at the board. Then the telephone rang in the hall, and he stood up.'),
      S('edmund', 'sad', 'I’m so sorry, Professor. That will be my publisher. Shall we call it a draw?'),
      N('That always happens. He starts a game, he plays beautifully, and then the telephone rings. I’d never thought much about it.'),
      S('marchetti', 'neutral', 'What a pity. Cordelia, Felix, come and look at this while we wait. I’m going to set up a puzzle. White can win the game in one move. Can you find it?'),
      S('cordelia', 'neutral', 'One move? Give me a moment. I know every position in Father’s book, and I don’t recognise this one.'),
      S('felix', 'sad', 'I can’t see it either. Sorry, Professor.'),
      N('I was standing behind them with the milk jug. I didn’t know the rules. I didn’t even know what the pieces were called. But I couldn’t stop looking at that board.'),
      N('I put my hand in my pocket and held on to the wooden horse. I don’t know why I said the words. I only whispered them.'),
      S('hero', 'neutral', 'Caïssa, show me.'),
      S('caissa', 'neutral', 'Look, then.'),
      N('One of the pieces began to glow. It was a soft gold light, like a lamp behind a curtain. I looked round at the others. Nobody else had noticed it.'),
      S('hero', 'surprised', 'Excuse me. Could I try something?')
    ] },

    pro_after: { bg: 'parlour', music: 'gift', lines: [
      S('marchetti', 'surprised', 'That’s checkmate. That’s the answer. {name}, how long have you been playing?'),
      S('hero', 'surprised', 'I haven’t. I don’t know how. What’s checkmate?'),
      S('marchetti', 'happy', 'It means their king is under attack and can’t escape. It’s how you win a game of chess. And you just did it.'),
      S('cordelia', 'angry', 'She can’t have. She must have seen it somewhere. She doesn’t even know the rules!'),
      S('hero', 'neutral', 'I didn’t see it anywhere. One of them just looked... brighter than the others. I can’t explain it.'),
      N('The professor stopped smiling. She looked at me for a long moment. Then she looked at the horse in my hand.'),
      S('marchetti', 'neutral', 'There’s an old name for that. Caïssa is the goddess of chess, in a poem. Every so often someone is born who can see a move the way you just did. People call it the Gift of Caïssa.'),
      S('marchetti', 'neutral', 'I’ve taught for thirty years, and I’ve only met one other person who had it. {name}, I’d like you to come to Blackmere.'),
      S('edmund', 'angry', 'No. That’s out of the question. It was a lucky guess, and she’s needed here.'),
      S('marchetti', 'neutral', 'Edmund, I write the chess column in the Sunday paper. I’d love to tell people that you sent your niece to us. I’d hate to have to tell them that you refused.'),
      N('My uncle was quiet for some time. He wasn’t just angry. I’d seen him angry before. This time he looked frightened.'),
      S('edmund', 'sad', 'Very well. One term. She’ll find it very hard, and I don’t want anyone to say I didn’t warn her.'),
      S('hero', 'surprised', 'I’m really going? To Blackmere?'),
      S('felix', 'happy', 'You’re really going. I’ll help you pack.')
    ] },

    // ------------------------------------------------------------ Chapter 1

    ch1_gates: { bg: 'train', music: 'calm', lines: [
      N('We took the morning train, the three of us. I’d never been so far from home. Felix fell asleep before we were out of the station.'),
      S('cordelia', 'neutral', 'I want to say something before we get there. I’ve worked for years to be good at this. Everyone else at Blackmere has too.'),
      S('cordelia', 'angry', 'You got in because of one move. So please don’t expect people to be pleased to see you.'),
      S('hero', 'sad', 'I didn’t ask to come, Cordelia. I don’t even know how it happened.'),
      S('cordelia', 'neutral', 'I know. That’s what makes it so annoying.'),
      D('gates'),
      N('Blackmere stands at the edge of a lake, with mountains behind it. It was getting dark when we arrived, and every window was lit. Professor Marchetti was waiting for me at the gates.'),
      S('marchetti', 'happy', 'Welcome, {name}. How do you feel?'),
      S('hero', 'sad', 'Like there’s been a mistake. Everyone here knows how to play. I don’t know anything.'),
      S('marchetti', 'neutral', 'Then we’ll start at the beginning. In four days you have a placement exam, and it only covers the basics. I’ll teach you myself.'),
      S('marchetti', 'neutral', 'Don’t try to learn the whole game at once. Meet the pieces one at a time. Each of them moves in its own way, and that’s nearly all there is to know about it.'),
      S('hero', 'happy', 'So it’s like meeting people. I find out what each one can do, and then I work out who to ask for help.'),
      S('marchetti', 'happy', 'That’s a very good way to think of it. Let’s start with the rook. It’s the one that looks like a castle tower, and it moves in straight lines.')
    ] },

    ch1_father: { bg: 'hall', music: 'mystery', lines: [
      N('At supper I felt almost cheerful. I’d learned my first piece. Then two tall boys came over to our table with a list. They were identical twins.'),
      S('twins', 'neutral', '“Hello. I’m Castor Rook—” “—and I’m Pollux. We’re prefects.” “We just need your name—” “—for the register.”'),
      S('hero', 'happy', '{name} Vale.'),
      N('The people around us stopped talking. Somebody at the next table turned round to stare at me.'),
      S('twins', 'surprised', '“Vale?” “Are you Tobias Vale’s daughter?” “The one who—” “Castor, don’t.”'),
      S('hero', 'surprised', 'Yes, he’s my father. He works abroad. Why? Do you know him?'),
      S('felix', 'sad', '{name}, come outside with me for a minute. Please.'),
      D('corridor'),
      S('felix', 'sad', 'He isn’t abroad. I thought you knew. I’m so sorry. I thought someone had told you years ago.'),
      S('hero', 'sad', 'Told me what?'),
      S('felix', 'sad', 'He’s in prison. He was one of the best players in the world. Twelve years ago he came here to play in a big championship called the Meridian.'),
      N('He took a folded piece of newspaper out of his blazer. He held it for a moment, as if he wasn’t sure he should give it to me.'),
      S('felix', 'sad', 'I cut this out of an old paper in the library last year. I wanted to understand what happened. You should be the one to have it.'),
      D('article'),
      N('It was dated the sixteenth of June, twelve years ago. There was a photograph of a man with dark, untidy hair, like mine. I’d never seen a picture of him before.'),
      N('“Champion caught cheating. Tobias Vale, the favourite to win the Meridian, was arrested yesterday at Blackmere Academy.”'),
      D('valeplay'),
      N('“Mr Vale arrived by the noon train on the fourteenth of June. He went straight to the board, with his suitcase beside him, and won his semi-final that afternoon.”'),
      N('I could see it as I read. He was leaning over the board with a knight in his hand, and he looked happy.'),
      D('valecaught'),
      N('“The next morning, just before the final, officials turned his chair over. Hidden inside the seat was a small device that could tell him what to play.”'),
      N('“Somebody had bet a fortune on Mr Vale to win. He was led out of the hall in front of the whole audience. He said that he had never seen the device before.”'),
      D('corridor'),
      N('I read it to the end. Then I went back to the photograph.'),
      S('hero', 'sad', 'Did anyone believe him?'),
      S('felix', 'sad', 'No. The court said he’d planned it all. They offered to let him out early if he’d confess, but he never has. He’s always said he didn’t do it.'),
      S('hero', 'sad', 'Can I really keep this?'),
      S('felix', 'neutral', 'Of course. It’s your dad.'),
      E('article'),
      N('I didn’t sleep much. Uncle Edmund had lied to me for twelve years. In the morning I went to find the professor, because I didn’t know what else to do.'),
      D('classroom'),
      S('marchetti', 'sad', 'Felix told me. We don’t have to work today, if you’d rather not.'),
      S('hero', 'neutral', 'I’d rather work. Show me the next piece.')
    ] },

    ch1_page19: { bg: 'classroom', music: 'calm', lines: [
      N('I stayed in the classroom to practise. After a while I noticed Cordelia watching me from the door.'),
      S('cordelia', 'neutral', 'So you’ve got to bishops. Father has a lovely line about them in his book, on page nineteen. Shall I tell you how it goes?'),
      S('hero', 'neutral', 'Yes, please.'),
      S('cordelia', 'happy', '“As I told my daughter: a bishop keeps its colour all its life.” That’s me. I’m the daughter he’s talking about.'),
      S('hero', 'neutral', 'You’re in a book! But how does a bishop keep its colour?'),
      S('cordelia', 'neutral', 'It only moves diagonally, so if it starts on a dark square, it can never reach a light one. That’s why you begin with two bishops, one for each colour.'),
      S('hero', 'happy', 'Oh! So neither of them can do the whole job alone.'),
      S('cordelia', 'neutral', 'Exactly. You’re quicker than I expected.'),
      N('After she’d gone, I couldn’t stop thinking about that line. I was sure I’d heard it before, but I’d never opened my uncle’s book in my life.'),
      N('And the voice I remembered wasn’t Uncle Edmund’s. It was somebody else’s, and it was warm.')
    ] },

    ch1_corkboard: { bg: 'dorm', music: 'calm', lines: [
      N('My bed is at the end of the dormitory. There’s a corkboard on the wall above it. Felix came by that evening with a ball of red string.'),
      S('felix', 'happy', 'I’ve brought you a present. It’s for when you make a mistake.'),
      S('hero', 'surprised', 'String? How does string help?'),
      S('felix', 'happy', 'I’ll show you. This is a mistake I made when I was learning.'),
      D('mistake'),
      N('He pinned a small paper chessboard to the corkboard, with a white rook and a black bishop cut out of card. “The rook was mine,” he said. “I moved it up one square, and the bishop captured it.”'),
      N('He tied the red string to the bishop and ran it along the diagonal to the rook. “I hadn’t noticed the bishop at all. But with the string there, you can see exactly how it caught me.”'),
      D('mistakeback'),
      N('Then he took the string off and moved the rook back to where it had started. “Now you know what went wrong. So you take the move back, and you try a different one.”'),
      D('dorm'),
      S('hero', 'surprised', 'Am I really allowed to take a move back?'),
      S('felix', 'neutral', 'When you’re learning, always. As often as you like. Father says it’s a sign of weakness, but I think it’s just how people learn things.'),
      N('So that’s how I’m going to practise. When a piece of mine can be caught, I’ll look for the red string on the board. And I can use Undo as often as I like.'),
      S('hero', 'happy', 'Thank you, Felix. It’s a very good present. What should I practise next?'),
      S('felix', 'neutral', 'Safety. You know how your own pieces move now. The other side’s pieces move the same way. So before you put a piece on a square, check whether one of theirs can reach it.'),
      N('He yawned and rubbed his eyes. He had ink all over his fingers, though none of us had been given any homework yet.'),
      S('hero', 'neutral', 'Are you all right? You always look so tired.'),
      S('felix', 'neutral', 'I’m fine. I just stay up too late. Go on, try this one.')
    ] },

    ch1_examday: { bg: 'hall', music: 'tense', lines: [
      N('The exam was in the great hall. I went early, while it was still empty, because I had a letter to send. I’d written to my father in prison.'),
      N('I’d never written to him before. I hadn’t told anyone about it, not even Felix. I was afraid that he might not write back.'),
      N('Mr Crane, the Deputy Head, was setting out the pieces. He was in charge of the exam, and he looked after the school’s post as well.'),
      S('hero', 'neutral', 'Excuse me, sir. Could you send this for me, please? It’s to my father. I haven’t told anyone else about it.'),
      S('crane', 'neutral', '(He read the address twice.) I see. I shall see to it myself, Miss Vale. Nobody else needs to know.'),
      N('He put the letter inside his jacket. Then the doors opened, and people came in to watch the exam. Cordelia was there, and so were the twins.'),
      N('I sat down in front of the board. My hands were shaking. Everyone in that room knew who my father was, and I wanted so much to show them.'),
      S('hero', 'neutral', '(I held the horse in my pocket.) Caïssa, show me. Please. I need them to stop looking at me like that.'),
      N('I waited for the light. Nothing happened. I tried again, and still nothing happened.'),
      S('hero', 'sad', 'Professor, it isn’t working. The Gift. I can’t see anything.'),
      S('marchetti', 'neutral', 'I wondered if that might happen. It’s all right. Look at me for a second, and take a breath.'),
      S('marchetti', 'happy', 'You don’t need it. You know how a rook moves. You know how a bishop moves. You know how to check whether a square is safe. That’s everything this exam asks for.'),
      S('hero', 'neutral', 'And if I get it wrong?'),
      S('marchetti', 'neutral', 'Then you take it back and look again. There’s no hurry at all.')
    ] },

    ch1_after: { bg: 'hall', music: 'triumph', lines: [
      S('marchetti', 'happy', 'That’s it. You’ve passed! You’ll be in the beginners’ class, and you’ve earned your place in it.'),
      S('hero', 'happy', 'I did it without the light. I just... looked, and worked it out.'),
      S('marchetti', 'happy', 'You did. How did it feel?'),
      S('hero', 'happy', 'Slower. But better, I think. When the light shows me something, I don’t know why it’s right. This time I knew why.'),
      S('felix', 'happy', 'Well done, {name}! I was so nervous I had to go and stand outside.'),
      S('cordelia', 'neutral', 'The beginners’ class is mostly eleven-year-olds, you know. ...But you didn’t panic. I would have panicked.'),
      D('greenwriting'),
      N('Mr Crane didn’t congratulate me. He was writing something in a small green book, and when he saw me looking he closed it.')
    ] },

    // ------------------------------------------------------------ Chapter 2

    ch2_letter: { bg: 'dorm', music: 'mystery', lines: [
      N('Two days later I had a letter from Uncle Edmund. He’d never written to me before.'),
      S('edmund', 'happy', '“Dear {name}, I hear that you passed your exam. Well done. I am sorry that you had to find out about your father. I only wanted to protect you.”'),
      S('edmund', 'sad', '“But please don’t write to him again. A letter from you will only make things harder for him. It is better to leave him in peace.”'),
      S('hero', 'surprised', 'How does he know I wrote to Dad?'),
      S('felix', 'surprised', 'You wrote to your dad? You didn’t tell me that.'),
      S('hero', 'neutral', 'I didn’t tell anyone. I just gave the letter to Mr Crane to send, before the exam.'),
      S('felix', 'neutral', 'Then somebody here is telling Father what you do. Who could have known about that letter?'),
      A('Uncle Edmund knows that I wrote to my father. Who told him?',
        O('Professor Marchetti. She’s known him for years.',
          S('felix', 'neutral', 'But did you ever tell her about the letter?'),
          S('hero', 'neutral', 'No. I didn’t say anything to her. So she couldn’t have told him.')),
        O('Castor and Pollux. Prefects have to report things.',
          S('hero', 'neutral', 'They were in the hall for the exam. But they came in after I’d handed the letter over, so they never saw it.')),
        YES('Mr Crane. He’s the only person who saw the letter.',
          S('hero', 'angry', 'We were alone when I gave it to him. He said nobody else needed to know. And then he told my uncle.'),
          S('felix', 'surprised', 'He and Father have known each other for years. But why would he tell him about your letter?')),
        O('Cordelia. She was watching, and she tells her father everything.',
          S('felix', 'neutral', 'She’ll have told him that you passed. But did she know about the letter?'),
          S('hero', 'neutral', 'No. It was already inside Mr Crane’s jacket when she came in.'))),
      S('hero', 'neutral', 'He was writing in a green book after my exam. If I could see what’s in it, I’d know what this is about.'),
      S('felix', 'neutral', 'It’ll be in his study. That’s locked away behind half the school, and we’re not allowed out of the dormitories after nine.'),
      S('hero', 'neutral', 'Then I need to learn to get past people. (I took the wooden horse out of my pocket.) Felix, how does this one move?'),
      S('felix', 'happy', 'The knight? It’s the strangest one of all. Two squares in a straight line, then one to the side. Come on, I’ll show you.')
    ] },

    ch2_plan: { bg: 'corridor', music: 'tense', lines: [
      N('Every floor at Blackmere is laid out in squares, like a chessboard. So Felix and I planned our route to the study on a real board.'),
      S('felix', 'neutral', 'Here’s what makes the knight special. A rook or a bishop has to stop when something is in its way. A knight doesn’t. It jumps straight over.'),
      S('hero', 'happy', 'So walls don’t matter?'),
      S('felix', 'happy', 'Not to a knight. It only matters whether the square you land on is free.'),
      S('hero', 'neutral', 'What about the prefects? They’ll be walking around.'),
      S('felix', 'neutral', 'That’s the hard part. The lamps go out at nine, so you won’t be able to see all of the board. You’ll only see the squares your own pieces can reach.'),
      S('hero', 'surprised', 'And someone could be standing in the dark?'),
      S('felix', 'neutral', 'Yes. So go slowly. Look at what you can see before every step. If you do get caught, we just go back and try another way.'),
      S('hero', 'neutral', 'You’re a good teacher, you know. Better than you think.'),
      S('felix', 'sad', 'That’s kind of you. Nobody’s ever said that to me.')
    ] },

    ch2_felix: { bg: 'corridor', music: 'tense', lines: [
      N('We were almost at the study when a stair creaked under my foot. Somewhere ahead of us, a door opened.'),
      S('twins', 'angry', '“Who’s there?” “It’s past nine!”'),
      S('felix', 'neutral', '(He was whispering.) Get behind the curtain. I’ll talk to them.'),
      S('hero', 'surprised', '(I was whispering too.) Felix, no. You’ll get into trouble!'),
      S('felix', 'happy', 'I’m a Vale. I’m always in trouble for something. Go and find that book.'),
      N('He walked out into the lamplight with his hands up.'),
      S('felix', 'neutral', 'It’s only me. I couldn’t sleep. Would you walk me back? I get lost in the dark.'),
      S('twins', 'neutral', '“Oh. Felix.” “Are you all right?” “You do look awful.” “Come on, we’ll take you.”'),
      N('I listened to their footsteps going away. He’d done that for me without even stopping to think.'),
      N('There were still three guards outside the study door. On the board I could capture them, by landing on their squares. But some of them were protecting each other.'),
      N('So I had to be careful about the order. If I took one that was protected, another guard would catch me straight away.')
    ] },

    ch2_ledger: { bg: 'study', music: 'mystery', lines: [
      N('The study was very neat. There were shelves and shelves of labelled boxes.'),
      D('greendrawer'),
      N('The green book was in the top drawer of the desk.'),
      E('ledger'),
      D('greenweeks'),
      N('It was a list of payments. Every week, someone called “E.V.” had sent Mr Crane money, and beside each payment he’d written: “Report on the niece.”'),
      D('study'),
      S('hero', 'angry', 'E.V. That’s Edmund Vale. He’s been paying Mr Crane to spy on me.'),
      D('greenletter'),
      N('An envelope was tucked inside the back cover. It was my letter to Dad. Mr Crane had never sent it.'),
      N('But I’d only been at Blackmere for three weeks, and the book was old. I turned back to the very first page.'),
      D('greenfirst'),
      N('The first payment was twelve years ago, on the twelfth of June. “From E.V., two thousand pounds. For furniture.”'),
      A('Uncle Edmund first paid Mr Crane twelve years ago. What was that payment for?',
        O('To spy on me, the same as now.',
          S('hero', 'neutral', '(I was four years old then, and nowhere near this school. There was nothing to report. And he wrote “furniture”.)')),
        YES('Something to do with my father. That was the summer he was arrested.',
          S('hero', 'surprised', '(They found the device hidden in Dad’s chair that same week. A chair is furniture.)'),
          S('hero', 'sad', '(Did my uncle pay someone to put it there?)')),
        O('Just some furniture for the school.',
          S('hero', 'neutral', '(Two thousand pounds, sent in secret to the Deputy Head? And look at the date. What else happened that June?)'))),
      D('study'),
      N('I heard footsteps on the stairs, and somebody jingling keys.'),
      S('crane', 'neutral', '(He was outside the door.) How odd. I am quite sure I locked this.'),
      N('I put everything back, even my letter, so he wouldn’t know I’d been there. Then I climbed out of the window. I was shaking. But for the first time, I thought my father might be telling the truth.')
    ] },

    // ------------------------------------------------------------ Chapter 3

    ch3_squad: { bg: 'library', music: 'calm', lines: [
      N('I told Felix everything the next day, in the quietest corner of the library. I was afraid he’d be angry with me. It was his father I was accusing.'),
      S('felix', 'sad', 'I don’t want it to be true. But I can’t tell you that you’re wrong. What do you need?'),
      S('hero', 'neutral', 'One payment in a book doesn’t prove anything. I need to know what really happened at that championship. And I need to get better at chess, because people here only talk to you if you play.'),
      S('felix', 'happy', 'Then it’s time you met the queen. She moves like a rook and a bishop put together. She’s the strongest piece you have.'),
      S('hero', 'happy', 'I like her already. Who else is there?'),
      S('felix', 'neutral', 'The pawns, the small ones at the front. They walk forward one square at a time. They look like the least important pieces on the board.'),
      S('hero', 'neutral', 'But they aren’t?'),
      S('felix', 'happy', 'If a pawn gets all the way to the other side, you can swap it for a queen. It’s called promotion.'),
      S('hero', 'surprised', 'Any pawn? Even the smallest, slowest one, as long as it keeps going?'),
      S('felix', 'happy', 'Any of them.'),
      S('hero', 'happy', 'It’s like someone going undercover. Nobody pays attention to them, and then they turn out to be the queen.')
    ] },

    ch3_king: { bg: 'library', music: 'calm', lines: [
      N('Professor Marchetti found us there and sat down. She picked up the last piece I hadn’t learned, the one with the cross on top.'),
      S('marchetti', 'neutral', 'This is the king. The whole game is about him. If your king is trapped, you’ve lost, even if you still have everything else.'),
      S('hero', 'surprised', 'Then he must be very powerful.'),
      S('marchetti', 'neutral', 'Not at all. He moves just one square at a time. He can’t look after himself very well, so the others have to do it for him.'),
      S('hero', 'neutral', 'So he’s like a client. We’re all working to keep him safe.'),
      S('marchetti', 'happy', 'Yes, just like that. And there’s one strict rule. He’s never allowed to step onto a square where he could be captured.'),
      S('hero', 'neutral', 'What if someone attacks him where he’s already standing?'),
      S('marchetti', 'neutral', 'That’s called check, and you have to deal with it at once. You can move him away, put another piece in between, or capture the piece that’s attacking him.'),
      S('hero', 'neutral', 'Move, block or capture. All right. Let me try.')
    ] },

    ch3_menu: { bg: 'hall', music: 'mystery', lines: [
      S('felix', 'happy', 'I’ve found something. Players write down every move of a game on a sheet of paper, so there’s a record. Your father’s last game still exists.'),
      S('hero', 'surprised', 'Where is it?'),
      S('felix', 'neutral', 'A man called Baron Otterlie has it. He gives the school a lot of money, and he collects things from famous tournaments. It’s hanging in his dining room.'),
      S('hero', 'neutral', 'Would he let us see it?'),
      S('felix', 'neutral', 'He never gives anything away. But he loves a bet, and he loves chess. You could play him for it.'),
      S('hero', 'sad', 'I’ve only just learned how the pieces move. I can’t beat a grown man.'),
      S('felix', 'neutral', 'You might beat this one. He’s greedy. If he can capture something, he does it straight away, and he never asks himself why you left it there.'),
      S('hero', 'neutral', 'So I could leave something out on purpose. But how do I know if it’s a good swap?'),
      S('felix', 'neutral', 'People give each piece a number, for how useful it is. A pawn is one. Knights and bishops are three. A rook is five, and a queen is nine.'),
      S('hero', 'surprised', 'One, three, three, five, nine. I’ll never remember all that in the middle of a game.'),
      S('felix', 'happy', 'You don’t have to. (He wrote the numbers on a scrap of paper and handed it to me.) Keep this with you. You can look at it whenever you’re playing.'),
      S('hero', 'happy', 'So if I give up three and get five back, that’s a good swap.'),
      S('felix', 'happy', 'Right. Just remember the numbers don’t decide who wins. Only the king does that.'),
      S('felix', 'neutral', 'Try one before we go. It’s about choosing which piece to swap.')
    ] },

    ch3_dinner: { bg: 'parlour', music: 'mystery', lines: [
      S('baron', 'happy', 'Come in, come in! You must be frozen. Sit down and have something to eat. Have two of everything!'),
      S('hero', 'happy', 'Thank you, sir. It’s very kind of you to see us.'),
      N('The sheet of paper was in a gold frame on the wall behind him. I could read my father’s name on it from where I sat.'),
      S('hero', 'neutral', 'Baron, were you there? When my father played that game?'),
      S('baron', 'surprised', 'Your father? Good heavens. You’re Tobias Vale’s girl. Yes, I was there. I met him at the door myself.'),
      S('baron', 'neutral', 'He came straight from the noon train that very day. He still had his suitcase in his hand. And there was a child’s mitten sticking out of his top pocket, a little red one.'),
      S('hero', 'sad', '...I have a red mitten. I’ve only ever had one. I never knew where the other one went.'),
      S('baron', 'sad', 'Oh, my dear. I didn’t think. I’ve been telling that story for years as if it were a joke.'),
      S('hero', 'neutral', 'Would you let me have the sheet?'),
      S('baron', 'neutral', 'Ah. Well. I never give away anything from my collection. It’s a rule of mine.'),
      S('hero', 'neutral', 'Then let’s play for it, with all the pieces on both sides. If I capture your queen, I take it home with me.'),
      S('baron', 'happy', 'A bet! Now you’re talking. Done! And I warn you, if you leave anything lying about, I shall take it!'),
      N('Felix looked at me across the table. We were both thinking the same thing. That was exactly what I wanted him to do.')
    ] },

    ch3_scoresheet: { bg: 'parlour', music: 'mystery', lines: [
      S('baron', 'surprised', 'My queen! You left that piece there on purpose!'),
      S('hero', 'happy', 'I did. I’m sorry. You did say you’d take anything.'),
      S('baron', 'happy', 'I did say that! Oh, well played. A bet’s a bet. Here, it’s yours.'),
      E('scoresheet'),
      N('It was dated the fourteenth of June. There was a second page behind it, from the trial. It listed every move that the hidden device had suggested during that game.'),
      S('felix', 'surprised', '{name}, look at this. Here the device told him to capture the rook. He didn’t. He moved his king instead, and he won five moves later.'),
      S('felix', 'neutral', 'It happens again here. And here. He keeps playing something different, and his move is always better.'),
      A('The device suggested one move, and Dad played a better one, again and again. What does that mean?',
        O('The device was broken.',
          S('felix', 'neutral', 'Its moves weren’t bad. They just weren’t as good as his. If you had help hidden in your chair, wouldn’t you use it?')),
        O('He was cheating, but not very well.',
          S('baron', 'neutral', 'But he won, my dear. And he won with his own moves, not with the machine’s. That’s hardly cheating.')),
        YES('He wasn’t using it. He may not even have known it was there.',
          S('hero', 'neutral', 'Nobody cheats by ignoring the answers. He was just playing.'),
          S('felix', 'sad', 'It was all written down. Nobody at the trial can have compared the two.'))),
      S('baron', 'sad', 'Do you mean he’s innocent? I’ve had that on my wall for twelve years. I never once read the second page.'),
      S('hero', 'neutral', 'If he didn’t hide the device, someone else did. I need to find out who.'),
      S('baron', 'neutral', 'Then you come to me if you need anything. Anything at all. I mean it.')
    ] },

    // ------------------------------------------------------------ Chapter 4

    ch4_corner: { bg: 'classroom', music: 'calm', lines: [
      N('I showed Professor Marchetti everything: the payment in Mr Crane’s book, and my father’s last game. She read the second page twice.'),
      S('marchetti', 'sad', 'I should have looked at this years ago. A lot of us should have.'),
      S('hero', 'neutral', 'Is it enough to prove he didn’t do it?'),
      S('marchetti', 'neutral', 'Not yet. It shows he didn’t use the device. A lawyer would still say he’d hidden it. You need to show who put it in that chair, and when.'),
      S('hero', 'sad', 'I feel as if I’m so close, and I can’t finish it.'),
      S('marchetti', 'neutral', 'Then today’s lesson is about finishing. You already know check, when a king is under attack. Checkmate is when he’s under attack and there’s no way out. That’s how a game is won.'),
      S('hero', 'neutral', 'So I should keep attacking the king until he runs out of places to go?'),
      S('marchetti', 'happy', 'Everyone tries that at first! He just keeps walking away. It’s better to work out where he could escape to, and cover those squares first. The attack comes last.'),
      S('marchetti', 'neutral', 'It’s the same with your case. Close off every excuse, one by one. Then say who did it.')
    ] },

    ch4_chair: { bg: 'classroom', music: 'mystery', lines: [
      N('I was putting the pieces back in their box when the door banged open. It was Felix. He’d been running, and Felix never runs.'),
      S('felix', 'surprised', '{name}. You won’t believe this. You have to come with me.'),
      S('hero', 'surprised', 'What is it? What’s happened?'),
      S('felix', 'sad', 'I don’t know how to say it. I think you need to see it. Quickly, while the door’s still open.'),
      D('corridor'),
      N('He led me down two flights of stairs and along a corridor I’d never used. He didn’t say a word the whole way.'),
      S('felix', 'neutral', 'It’s the trophy room. They keep it locked, except when there are visitors. I’d never been inside. But the twins are in there cleaning, and I looked in as I went past.'),
      N('He stopped at the last door. Then he stood back, so that I could go in first.'),
      D('trophy'),
      N('There were gold cups all the way up the walls. But the lamp in the middle of the room wasn’t shining on a cup.'),
      N('It was shining on a chair.'),
      S('hero', 'neutral', '“The Cheat’s Chair.”'),
      S('hero', 'sad', '...Felix. Is that his?'),
      S('felix', 'sad', 'Yes. It’s the one he sat in. It’s where they found the device.'),
      N('It was smaller than I’d imagined. The velvet was worn thin on the arms of the back, where people had held on to it. One of them was my father.'),
      S('hero', 'angry', 'They put a rope round it. They put a lamp on it. They bring visitors in here to look at him and laugh.'),
      S('hero', 'sad', 'He could have come home years ago, if he’d only said he did it. He never would. So he’s still in prison, and this is all anyone here remembers about him.'),
      N('Felix didn’t try to make it better. He just stood next to me. For a while, neither of us moved.'),
      N('Then I remembered what Professor Marchetti had said. Show who put it in that chair, and when.'),
      S('hero', 'surprised', 'Felix, this is it. This is what we need to prove it!'),
      S('felix', 'surprised', 'The chair? But it’s what they used to prove he was guilty.'),
      S('hero', 'neutral', 'Somebody hid that device in here, and it wasn’t Dad. They must have opened the chair to do it. If they left a mark, it’s been sitting under this lamp for twelve years.'),
      N('I ducked under the rope and knelt down, until my nose was almost touching the seat.'),
      D('seat'),
      N('The stitches along the front were small and gold and perfectly even. Then, halfway across, they changed. The rest were pale and crooked, as if someone had been in a hurry.'),
      S('hero', 'surprised', 'Felix. Look at the thread.'),
      D('trophy'),
      S('twins', 'surprised', '“Please don’t touch that—” “Oh. It’s you.” “We’re sorry.” “We’ve never liked that sign.”'),
      S('hero', 'neutral', 'Can I ask you something? The stitching on one side of the seat is a different colour. Has it been mended?'),
      S('twins', 'surprised', '“Our grandfather would know.” “He mended all the furniture here.” “He’s retired now, but he kept every receipt.” “We’ve got them in a box.”'),
      S('hero', 'surprised', 'Could I see them?'),
      S('twins', 'neutral', '“They’re private, really.” “But we could play you for them.” “We’ve wanted to play you—” “—since we heard about the Baron.”'),
      S('twins', 'happy', '“You can have all your pieces.” “We’ll just have a king and two rooks.” “We’re very good with rooks.” “It’s our name.”'),
      S('felix', 'neutral', 'They really are good. Two rooks can work as a team. One blocks a whole row so the king can’t cross it, and the other pushes him back. Row by row, he runs out of space.'),
      S('hero', 'neutral', 'Then I’d better learn how to do it myself, before they do it to me.')
    ] },

    ch4_stale: { bg: 'dorm', music: 'calm', lines: [
      S('hero', 'happy', 'That’s so satisfying. He just runs out of room.'),
      S('felix', 'neutral', 'It is. But there’s one thing that can go wrong, and I want to show you before you play the twins. I’ve lost a win this way. I was nine, and I cried.'),
      S('hero', 'neutral', 'What happened?'),
      S('felix', 'neutral', 'I had nearly everything left, and the other boy only had his king. I trapped him so well that he couldn’t move anywhere. But I hadn’t put him in check.'),
      S('hero', 'surprised', 'Isn’t that a win?'),
      S('felix', 'neutral', 'No. If someone isn’t in check and has no legal move, the game just stops. It’s called stalemate, and it counts as a draw. Nobody wins.'),
      S('hero', 'sad', 'Even though you were so far ahead? That’s horrible.'),
      S('felix', 'happy', 'It is. So when you’re winning, ask yourself one question before each move. What can he still do after this?'),
      S('hero', 'neutral', 'What can he still do after this. I’ll remember.')
    ] },

    ch4_twins: { bg: 'hall', music: 'tense', lines: [
      N('Word had got round, and half the school came to watch. A few weeks ago that would have terrified me. It still did, a bit.'),
      S('twins', 'happy', '“Thank you for coming.” “This is our favourite thing.” “Castor moves one rook—” “—and Pollux moves the other.”'),
      S('hero', 'happy', 'How do you decide whose turn it is?'),
      S('twins', 'neutral', '“We don’t, really.” “We just know.”'),
      S('cordelia', 'neutral', '{name}. Can I give you some advice?'),
      S('hero', 'surprised', 'You want to help me?'),
      S('cordelia', 'neutral', 'I want to watch a proper game. You have a lot more pieces than they do, so don’t rush. Bring everyone out first. People lose when they’re in a hurry to win.'),
      S('hero', 'happy', 'Thank you, Cordelia.'),
      S('cordelia', 'neutral', 'Don’t make a fuss about it.')
    ] },

    ch4_receipt: { bg: 'hall', music: 'mystery', lines: [
      S('twins', 'happy', '“Checkmate!” “She got both of us!” “That was wonderful.” “Come on, we’ll fetch the box.”'),
      D('tin'),
      N('It was an old biscuit tin, packed so full that the lid had gone out of shape. Inside were hundreds of little yellow papers, all in their grandfather’s handwriting.'),
      N('The twins knelt on the floor of the hall and went through them one at a time. Felix and I knelt down next to them. I tried not to breathe on anything.'),
      D('hall'),
      S('twins', 'neutral', '“Two tables.” “A piano stool.” “This is the right summer.” “Another table—”'),
      S('twins', 'surprised', '“Pollux.” “I see it.” “It’s for a chair.” “{name}, you should be the one to read it. You won it.”'),
      N('Castor put it in my hands. The paper was so thin that I could see my fingers through it.'),
      D('receipt'),
      N('“One chair, great hall. Seat opened and sewn up again. No fault found. Customer insisted.”'),
      N('And at the bottom, underlined twice: “Paid, S. Crane.”'),
      S('hero', 'surprised', 'Mr Crane. He’s the one who had it opened.'),
      S('felix', 'neutral', 'And there was nothing wrong with it. So that’s why the stitches don’t match.'),
      S('hero', 'sad', 'But he could still say that Dad asked him to do it. It isn’t enough. There has to be something else.'),
      N('I went back to the top and read it again, more slowly. This time I didn’t skip the first line.'),
      D('receiptdate'),
      N('“13th June.”'),
      N('I read it three times, to be sure. My hands had started to shake.'),
      S('hero', 'surprised', 'Felix. Look at the date.'),
      S('felix', 'neutral', 'The thirteenth of June. Why? What is it?'),
      N('I felt in my pocket for the newspaper cutting. I’d carried it with me ever since Felix gave it to me. I unfolded it and found the line I wanted.'),
      D('article'),
      N('“Mr Vale arrived by the noon train on the fourteenth of June.”'),
      N('And I thought about the Baron, waiting at the door to meet him.'),
      A('The seat was opened and sewn up on the thirteenth of June. Why does the date matter so much?',
        O('It shows that the chair was old and needed mending.',
          S('twins', 'neutral', '“But it says there was no fault.” “Grandad thought it was strange.” “He wrote ‘customer insisted’.” “He never wrote that.”')),
        YES('Dad wasn’t here yet. He arrived on the fourteenth.',
          S('hero', 'surprised', 'It’s in the newspaper, and the Baron met him at the door! He’d come straight from the train, with his suitcase, on the day of the game. The chair had been sewn up the day before.'),
          S('felix', 'neutral', 'So he can’t have hidden anything in it. It was already there when he sat down.')),
        O('Dad must have asked Mr Crane to do it for him.',
          S('felix', 'neutral', 'But your father never paid Mr Crane anything. We’ve seen the book. Think about where your father was on the thirteenth.'))),
      E('chair'),
      D('hall'),
      N('Nobody said anything for a moment. I folded the receipt along its old crease, very carefully, and held on to it.'),
      S('hero', 'sad', 'He sat down in that chair, and he had no idea.'),
      S('felix', 'sad', 'And the money for it came from E.V. From my father.'),
      N('He said it very quietly. I’d been so busy thinking about my dad that I’d forgotten we were talking about his.'),
      S('hero', 'sad', 'Felix, you don’t have to keep helping me. I’d understand.'),
      S('felix', 'neutral', 'I want to know the truth too. I think I’ve been afraid of it for a long time. Can we just play something, though? For a little while?')
    ] },

    // ------------------------------------------------------------ Chapter 5

    ch5_fork: { bg: 'library', music: 'calm', lines: [
      N('Now I knew how it was done. Mr Crane hid the device, and Uncle Edmund paid him. What I didn’t understand was why.'),
      S('hero', 'neutral', 'He’s rich. He’s famous. He’s got everything. Why would he do that to his own brother?'),
      S('marchetti', 'neutral', 'I don’t know. But somebody does. When people don’t want to answer you, it helps to ask in a way that’s hard to wriggle out of. Do you want to see how it’s done in chess?'),
      S('hero', 'happy', 'Always.'),
      S('marchetti', 'neutral', 'Say one of your pieces attacks something. The other player simply moves it to safety. But what if your piece attacks two things at the same time?'),
      S('hero', 'neutral', 'They can only move one of them. So I’d get the other!'),
      S('marchetti', 'happy', 'It’s called a fork. Knights are wonderful at it, because nobody expects where they’ll jump. But any piece can do it, even a pawn.'),
      S('hero', 'happy', 'It’s like asking two suspects a question at the same time. They can’t both get their story straight.'),
      S('marchetti', 'happy', 'A double interrogation. I like that. Try it with the knight first.')
    ] },

    ch5_leverage: { bg: 'corridor', music: 'tense', lines: [
      N('Mr Crane stopped me on my way to supper. He waited until the corridor was empty.'),
      S('crane', 'angry', 'You have been asking about a chair, Miss Vale. I advise you to stop. People who ask questions about that chair tend to leave this school.'),
      S('hero', 'neutral', 'Is that what my uncle told you to say?'),
      S('crane', 'surprised', 'I... have no idea what you mean. Go to supper.'),
      N('He walked away very fast. My heart was pounding. Felix had been waiting for me round the corner, and he’d heard all of it.'),
      S('felix', 'neutral', 'He’s scared. Did you see? He can’t tell you the truth, because then my father gets caught. And he can’t get away from you either.'),
      S('hero', 'neutral', 'He’s stuck.'),
      S('felix', 'happy', 'There’s a word for that in chess. It’s called a pin. A piece is pinned when it’s standing in front of something more valuable. If it moves out of the way, the valuable one gets captured.'),
      S('hero', 'neutral', 'So it has to stay where it is, even if I attack it?'),
      S('felix', 'neutral', 'Yes. And that means you’ve got time. You can bring another piece over and attack it again. Come on, I’ll show you before supper.')
    ] },

    ch5_lecture: { bg: 'hall', music: 'tense', lines: [
      N('That Friday, Uncle Edmund came to Blackmere to give a talk about his book. The hall was full. Cordelia sat in the front row.'),
      S('edmund', 'happy', 'Notice how quickly every piece finds its place. That is move seven. That is move eight! And from here, White has a wonderful position.'),
      S('felix', 'neutral', '(He whispered to me.) Now someone will ask him what comes next. Watch.'),
      N('A girl put up her hand and asked what White should play on move nine. A telephone rang somewhere. My uncle looked very sorry, and said he had to answer it.'),
      N('But I was sitting at the side, and I saw his hand. He had a little brass bell in his pocket. He was ringing it himself.'),
      N('Afterwards he found us in the corridor. Felix was standing in front of me, so my uncle had to talk to me over his shoulder.'),
      S('edmund', 'sad', '{name}. You look worn out. I did say you’d find it hard here. Come home at Christmas. You needn’t come back.'),
      S('felix', 'neutral', 'Father, that girl is looking for you. She still wants to know about move nine.'),
      S('edmund', 'surprised', 'Now? Where is she?'),
      N('Felix stepped aside to point down the corridor. Now there was nobody between my uncle and me, and he was too worried about the girl to be careful.'),
      S('hero', 'neutral', 'What was my father like, when you were boys?'),
      S('edmund', 'angry', 'He was lazy. I studied eleven hours a day. He would walk past with an apple in his hand, look at my board, and tell me the right move. Every time.'),
      N('He looked surprised that he’d said it. Then he walked off. I think it was the first honest thing he’d ever told me.'),
      S('hero', 'neutral', 'He was jealous of my dad. He’d never have told me that if he’d been thinking. Is that girl really looking for him?'),
      S('felix', 'happy', 'She’s probably at supper by now. But he had to deal with me first, and that left him open to you. We’ve just done a discovered attack.'),
      S('hero', 'surprised', 'Is that a real chess move?'),
      S('felix', 'neutral', 'It is. One piece moves out of the way, and the piece behind it can suddenly attack. It’s best if the first piece makes a threat too, like check. They can’t deal with both.'),
      S('hero', 'happy', 'So you were the piece that moved, and I was the one behind you.')
    ] },

    ch5_quiet: { bg: 'lake', music: 'mystery', lines: [
      N('That night I walked down to the lake. I took the horse out of my pocket and held it tight.'),
      S('hero', 'sad', 'Caïssa, show me. Is my father innocent? Please. I just want to be sure.'),
      N('I waited for a long time. The only light was the moon on the water.'),
      S('marchetti', 'neutral', 'I thought I might find you here. Your father used to come and stand in that same spot.'),
      S('hero', 'surprised', 'You knew him? You never told me that.'),
      S('marchetti', 'sad', 'No. I should have. I was the other player in the final, {name}. We were supposed to play the morning they arrested him. He was my friend.'),
      S('hero', 'sad', 'Did you think he’d done it?'),
      S('marchetti', 'sad', 'For about a year, yes. I believed what I was told. By the time I began to doubt it, it felt too late to say so. I’ve been ashamed of that ever since.'),
      S('marchetti', 'neutral', 'I didn’t come to your house for your uncle. I came to find out what had happened to Tobias’s little girl.'),
      S('hero', 'sad', 'I asked the light whether he’s innocent. It didn’t answer.'),
      S('marchetti', 'neutral', 'I don’t think it can. It only knows about chess. For anything else you need what everyone needs. You find evidence, and you find people who’ll help you.'),
      S('marchetti', 'happy', 'You’ve got both. Now come inside before you freeze. I’ve set up a puzzle for you, and I’d like to see you solve it without any light at all.')
    ] },

    ch5_cordelia: { bg: 'dorm', music: 'tense', lines: [
      N('Cordelia was standing by my bed, looking at the corkboard. She’d read all of it.'),
      S('cordelia', 'angry', 'You’ve put my father’s initials up here. You think he sent his own brother to prison.'),
      S('hero', 'sad', 'I wanted to tell you. I didn’t know how.'),
      S('cordelia', 'angry', 'He took you in! He gave you a home when nobody else would!'),
      S('hero', 'neutral', 'He told me my dad was working abroad, Cordelia. For twelve years. Did he tell you the truth?'),
      S('cordelia', 'sad', '...He told me not to mention it to you. He said it would upset you.'),
      N('Neither of us said anything for a moment. Then she took a key out of her pocket.'),
      S('cordelia', 'neutral', 'This opens the archive. Everything from the trial is in there. He asked me to look after it, and to make sure nobody went in.'),
      S('cordelia', 'angry', 'Play me for it. If I win, you take this board down and you never talk about him like that again. If you win, you can have the key.'),
      S('hero', 'neutral', 'You’re much better than I am.'),
      S('cordelia', 'neutral', 'I know. So I’ll play without my queen. I want it to be fair. When I win, I don’t want anyone to say it wasn’t.')
    ] },

    ch5_key: { bg: 'dorm', music: 'calm', lines: [
      N('Cordelia looked at the board for a long time. I thought she was going to shout at me. She didn’t.'),
      S('cordelia', 'sad', 'I know every line in Father’s book. But then you played something that isn’t in it, and I had to think for myself. I didn’t know what to do.'),
      S('hero', 'neutral', 'You did, though. That was when you were hardest to play against. I was really worried.'),
      S('cordelia', 'surprised', 'Were you? You’re not just saying that?'),
      S('hero', 'happy', 'I’m not. You nearly had me.'),
      N('She almost smiled. I didn’t want to spoil it. But there was something I had to ask.'),
      S('hero', 'neutral', 'That sentence on page nineteen. “As I told my daughter: a bishop keeps its colour all its life.” Do you remember him saying it to you?'),
      S('cordelia', 'neutral', 'Of course I do. I was...'),
      S('cordelia', 'sad', 'No. I don’t, actually. I remember reading it. I thought I must have been too little to remember the rest.'),
      N('She put the key down on my blanket. She was careful about it, as if it might break.'),
      S('cordelia', 'neutral', 'You won it. I hope you don’t find anything. I hope you’re wrong about him.'),
      S('hero', 'sad', 'I know. I’m sorry, Cordelia.')
    ] },

    // ------------------------------------------------------------ Chapter 6

    ch6_castle: { bg: 'library', music: 'calm', lines: [
      S('marchetti', 'neutral', 'So you’re going into the archive. If Mr Crane finds you there, he’ll want to play you for whatever you’ve found. It’s how things are settled at this school.'),
      S('hero', 'neutral', 'Then I need to be ready for a whole game, from the very first move to checkmate, with all the pieces on both sides. I’ve never done that.'),
      S('felix', 'neutral', 'The start is the easiest part to learn. You’re only trying to do three things. Put a pawn in the middle. Bring out your knights and bishops. Get your king somewhere safe.'),
      S('hero', 'neutral', 'How do I get him safe? He only moves one square at a time.'),
      S('marchetti', 'happy', 'There’s a special move for that, called castling. Once in each game, he can move two squares towards a rook, and the rook jumps over to his other side.'),
      S('hero', 'surprised', 'Two pieces in one move?'),
      S('marchetti', 'neutral', 'It’s the only time that’s allowed. The king and that rook mustn’t have moved before, and there mustn’t be anything between them.'),
      S('felix', 'neutral', 'And you can’t do it to escape from check, or if the king would pass through a square that’s under attack. So don’t leave it too late.'),
      S('hero', 'happy', 'A pawn in the middle, everyone out, king safe. I can remember that.')
    ] },

    ch6_archive: { bg: 'archive', music: 'mystery', lines: [
      N('The archive is in the cellars, right underneath the lake. Felix and I went down at midnight. It was cold, and we could hear water moving above our heads.'),
      S('felix', 'neutral', 'The boxes from the trial should be at the back. Every box has a label.'),
      S('hero', 'neutral', 'Why did Mr Crane keep them? If I’d done what he did, I’d have burned everything.'),
      S('felix', 'neutral', 'I think he keeps things in case he needs them. If my father ever turned on him, he’d have something to use.'),
      S('hero', 'surprised', 'Felix, look at this one. “Tobias Vale. Personal belongings. Not examined.”'),
      S('felix', 'angry', 'Not examined? They sent him to prison, and nobody even opened his box?'),
      N('It was on the far side of the room, behind the others. Mr Crane had left guards down there, and most of the lamps were off.'),
      S('hero', 'neutral', 'It’s the same as the corridor, only bigger. We light up as much as we can, and we don’t step where we can’t see.'),
      S('felix', 'neutral', 'You’ve got three pieces this time. Use them together.')
    ] },

    ch6_notebook: { bg: 'archive', music: 'mystery', lines: [
      N('Felix and I carried the box to the table and put it down under the lamp.'),
      D('boxshut'),
      N('It was still tied up with string. In twelve years, nobody had even undone the knot. So I did.'),
      D('boxopen'),
      N('I lifted the lid. There was a pair of reading glasses, and a train ticket for the fourteenth of June. There was a small red mitten.'),
      D('boxnotebook'),
      N('And under the mitten was a notebook.'),
      D('archive'),
      S('hero', 'sad', 'He had it with him. He had my mitten in his pocket the whole time.'),
      E('notebook'),
      S('hero', 'neutral', 'It says “Openings, for {name}, when she’s older.” He was writing me a chess book.'),
      S('felix', 'surprised', 'Can I see? ...I know this page. I know this one too. {name}, this is The Vale Method. It’s my father’s book, word for word.'),
      S('hero', 'neutral', 'Every opening stops after move eight. Then he’s left the rest of the page blank, as if he meant to finish it later.'),
      S('felix', 'neutral', 'Look at this line. “As I told {name}: a bishop keeps its colour all its life.”'),
      A('The same sentence is in Dad’s notebook and in Uncle Edmund’s book. Who wrote it first?',
        O('Uncle Edmund. He must have taught it to Dad.',
          S('felix', 'neutral', 'But Father’s book came out a year after the trial. This notebook was already locked in a box by then.')),
        O('Neither. It’s just a common saying.',
          S('felix', 'neutral', 'I’ve read a lot of chess books, and I’ve only ever seen it in that one. Look at whose name is in it.')),
        YES('Dad did. He really said it to me, and Uncle Edmund changed my name to “my daughter”.',
          S('hero', 'sad', 'That’s why I knew it. When Cordelia read it to me I heard someone else’s voice. It was Dad’s. I was remembering him.'),
          S('felix', 'sad', 'And that’s why Cordelia can’t remember it. It never happened to her.'))),
      S('felix', 'sad', 'He was jealous of your father, so he had him sent away. Then he took his work and put his own name on it.'),
      S('hero', 'neutral', 'I want to see my dad. I want to tell him we know.')
    ] },

    ch6_prison: { bg: 'prison', music: 'calm', lines: [
      N('Professor Marchetti drove me there on Saturday. She said she’d wait in the car. I think she was too nervous to come in.'),
      N('He was already sitting at the table. He had grey in his hair. He stood up when he saw me, and then he didn’t seem to know what to do with his hands.'),
      S('tobias', 'surprised', '{name}? You’re so tall. I’m sorry. I practised something to say, and I’ve forgotten all of it.'),
      S('hero', 'sad', 'Hello, Dad. I’ve still got your horse.'),
      S('tobias', 'happy', 'You kept him! You used to fall asleep holding him. I couldn’t bring myself to take him away from you.'),
      S('tobias', 'neutral', 'Did you get my letters? I’ve sent one every month, with a chess problem in it. I didn’t know if you’d like chess.'),
      S('hero', 'sad', 'I never got any letters. He told me you were working abroad. I thought you’d forgotten about me.'),
      S('tobias', 'sad', 'No. Never. Not for one day.'),
      S('hero', 'sad', 'I wrote to you too, in September, as soon as I found out where you were. Mr Crane was supposed to post it. He kept it.'),
      S('tobias', 'surprised', 'You wrote to me? Then tell me what it said. Tell me all of it.'),
      N('Neither of us could talk for a bit. Then I told him everything: the chair, the notebook, Felix and Cordelia. He listened with his hand over his mouth.'),
      S('hero', 'neutral', 'I have the Gift too. But it doesn’t always come. It didn’t come in my exam, when I needed it most.'),
      S('tobias', 'neutral', 'What did you ask it for?'),
      S('hero', 'sad', 'I asked it to make people stop looking down on me.'),
      S('tobias', 'happy', 'Ah. It can’t do that. It can only show you what’s on the board, and only if that’s what you really want to see. I had to learn that as well.'),
      S('tobias', 'happy', 'We’ve got half an hour left. Would you like to do one of my problems with me? I’ve waited a long time to ask you that.')
    ] },

    ch6_felix: { bg: 'library', music: 'calm', lines: [
      S('felix', 'neutral', 'How was he?'),
      S('hero', 'happy', 'He’s lovely. He’s funny. We did two of his problems together, and he was so proud when I got them. I didn’t want to leave.'),
      S('felix', 'happy', 'I’m glad. I really am.'),
      N('He wasn’t looking at me. He had an envelope in his hands, and he kept turning it over.'),
      S('felix', 'sad', 'I went home while you were away. I looked in Father’s desk. I found something, and I’m going to give it to you. But can I ask you for something first?'),
      S('hero', 'neutral', 'Of course.'),
      S('felix', 'sad', 'Would you play a game with me? A whole one, from the beginning. Once you’ve read this, everything’s going to change. I’d like us to have one ordinary game before it does.'),
      S('hero', 'happy', 'I’ve never played a whole one. The Baron and I stopped as soon as I had his queen. I’d like my first one to be with you.')
    ] },

    ch6_letter: { bg: 'library', music: 'mystery', lines: [
      S('felix', 'happy', 'Your first whole game, and you won it. In September you didn’t know what a rook was.'),
      S('hero', 'happy', 'I had a good teacher.'),
      S('felix', 'sad', 'Here. It’s a copy of a letter he sent to Mr Crane this autumn. He keeps copies of everything he writes.'),
      E('letter'),
      S('edmund', 'angry', '“Crane, the girl must not find out what you hid in that chair for me, or whose notebook I published. If she does, we are both finished. Send me a report every week.”'),
      S('edmund', 'neutral', '“You need not worry about Cordelia. She believes anything I tell her.”'),
      S('hero', 'sad', 'He admits it. He admits all of it.'),
      S('felix', 'sad', 'There’s something else. He’s supposed to be writing a second book. He can’t do it, so I’ve been writing it for him, at night. I’ve been doing it since I was thirteen.'),
      S('hero', 'sad', 'That’s why you’re always so tired. Oh, Felix. Why didn’t you tell anyone?'),
      S('felix', 'sad', 'He said it was our secret. He said it would hurt the family if people knew.'),
      S('felix', 'neutral', 'These were in the bottom drawer. They’re yours.'),
      N('He gave me a bundle of envelopes tied with string. There were more than a hundred of them. My name was on every one, in my father’s handwriting.'),
      S('felix', 'sad', 'I’ll understand if you don’t want to be friends with me any more.'),
      S('hero', 'happy', 'You just gave me my dad’s letters. You’re the best friend I’ve got.')
    ] },

    ch6_crane: { bg: 'archive', music: 'tense', lines: [
      N('We went back to the archive that night to fetch the rest of the trial papers. When I turned round, Mr Crane was standing on the stairs with a lamp.'),
      S('crane', 'angry', 'Miss Vale. You are out of bed after midnight, and that box does not belong to you.'),
      S('hero', 'neutral', 'It belongs to my father. And I have a letter that belongs to you. It’s from my uncle, about what you hid in the chair.'),
      N('The lamp shook in his hand.'),
      S('crane', 'sad', 'He promised me that he would destroy those copies.'),
      S('hero', 'neutral', 'He didn’t. He’s going to blame you for all of it, Mr Crane. You know he will. But if you tell the truth first, people will listen to you.'),
      S('crane', 'neutral', 'I need time to think. ...We shall settle it in the usual way. Play me. If you win, I will tell them everything.'),
      N('Then he blew out the lamp.'),
      S('felix', 'neutral', '(He was whispering.) He won’t attack you. He’ll hide behind his pieces and wait for you to make a mistake. You’ve got more pieces than he has, so swap them off one at a time.'),
      S('hero', 'neutral', 'All right, Mr Crane. I’ve played in the dark before.')
    ] },

    ch6_after: { bg: 'archive', music: 'mystery', lines: [
      S('crane', 'sad', 'I was in debt that summer, and he offered to pay me. I told myself it was only a chair. I have thought about your father every day since. I will sign whatever you need.'),
      N('I heard someone breathe in behind me. Cordelia was standing at the bottom of the stairs in her dressing gown. She’d picked up the letter from the table.'),
      S('cordelia', 'sad', '“You need not worry about Cordelia. She believes anything I tell her.”'),
      S('hero', 'sad', 'Cordelia, I’m so sorry. I didn’t want you to find out like this.'),
      S('cordelia', 'sad', 'I learned that whole book by heart. All four hundred pages. I thought he’d be proud of me. I used to wait outside his study in case he wanted to test me.'),
      S('cordelia', 'sad', 'He never did. Not once.'),
      N('Felix sat down on the bench and moved over to make room. She sat next to him, and I sat on her other side. None of us talked for a while.'),
      S('felix', 'neutral', 'I’d like to hear it, if you ever want to recite it to someone.'),
      S('cordelia', 'neutral', 'It isn’t even his. It’s {name}’s father’s book. ...It’s a beautiful book, {name}. I really did love it.'),
      S('hero', 'happy', 'Then you should tell him that. I think he’d like you.'),
      S('cordelia', 'neutral', 'I was horrible to you on the train. And before that. For years, really.'),
      S('hero', 'neutral', 'You were. Are you going to help us now?'),
      S('cordelia', 'neutral', 'Yes. I am.')
    ] },

    // ------------------------------------------------------------ Chapter 7

    ch7_challenge: { bg: 'tournament', music: 'tense', lines: [
      N('In March the Meridian Championship was held again, for the first time since my father’s arrest. Uncle Edmund was the guest of honour.'),
      N('The five of us went to the chief judge together: Professor Marchetti, the Baron, Felix, Cordelia and me. We put our evidence on her table, one piece at a time.'),
      S('edmund', 'neutral', 'This is very sad. Mr Crane is trying to save himself. My children are confused. And that notebook is a copy that {name} has made from my book.'),
      S('hero', 'angry', 'That isn’t true! It’s my father’s handwriting!'),
      S('edmund', 'sad', 'I don’t blame you, my dear. You miss him.'),
      N('He sounded so kind. I could see the judge starting to wonder.'),
      S('marchetti', 'neutral', 'There’s an easy way to settle this. If you wrote those openings, Edmund, you’ll understand them. You’ll know how they go on. So play a game against {name}, in front of everyone.'),
      S('edmund', 'surprised', 'Play? I retired from playing years ago.'),
      S('baron', 'happy', 'You’ve just retired from being retired! I’ll pay for the hall myself!'),
      S('edmund', 'angry', '...She only learned how the pieces move in September. Very well. Tomorrow.'),
      N('Everyone was looking at me. I tried to breathe normally.'),
      S('cordelia', 'neutral', 'Come with me. You need to practise, and I know how he plays better than anyone. I’ll set the first one up.')
    ] },

    ch7_lake: { bg: 'lake', music: 'gift', lines: [
      N('I couldn’t sleep that night. I took a small board down to the jetty and set up a position to practise.'),
      N('But I couldn’t concentrate. I kept thinking about the letters in his drawer, and about my dad waiting for an answer every month.'),
      S('hero', 'angry', 'I don’t just want to win. I want him to feel as bad as we did. I want it to be over quickly, and I want it to hurt.'),
      S('hero', 'angry', 'Caïssa, show me. Show me the fastest way.'),
      N('The light came straight away. It had never been so bright. The whole board turned gold, and so did the water around me.'),
      S('caissa', 'neutral', 'You asked for the fastest way.'),
      N('One move was shining brighter than all the rest. It looked so easy. I reached out my hand.')
    ] },

    ch7_lantern: { bg: 'lake', music: 'calm', lines: [
      S('hero', 'surprised', 'That move was wrong. If I’d played it, I’d have lost. Why did you show it to me?'),
      S('caissa', 'neutral', 'You did not ask me for a good move. You asked me for a fast one.'),
      S('hero', 'neutral', 'So you only ever show me what I ask for.'),
      S('caissa', 'neutral', 'I am a light, {name}. I cannot tell you what is wise. You must decide where to look.'),
      S('hero', 'neutral', 'In the exam I wasn’t really asking about the board at all. And tonight I was just angry.'),
      S('caissa', 'neutral', 'And the first time?'),
      S('hero', 'happy', 'The first time I didn’t want anything. I was just curious.'),
      D('tournament'),
      N('In the morning, the hall was full. Felix and Cordelia sat down with me for a last look at Dad’s notebook.'),
      A('Uncle Edmund will use Dad’s openings, and they’re very good. When will he start to have trouble?',
        O('Never. He’s a famous chess player.',
          S('cordelia', 'neutral', 'He’s famous for his book. Think about every time you’ve seen him play. Has he ever finished a game?')),
        O('When the telephone rings.',
          S('felix', 'happy', 'That’s close! But he makes it ring himself. Why does he always do it at the same point in the game?')),
        YES('After move eight. That’s where Dad’s notes stop.',
          S('hero', 'neutral', 'He played eight moves at home, and eight at his talk. Then the telephone rang. He’s never known what comes next, because Dad never wrote it down.'),
          S('cordelia', 'happy', 'And the telephone won’t ring today. I took the bell out of his coat.')),
        O('Right away, if I attack as fast as I can.',
          S('felix', 'neutral', 'That’s what the light showed you last night, and it was a trap. His first moves will be strong, because they’re your father’s. Where does the notebook stop?'))),
      S('marchetti', 'neutral', 'So don’t try to win early. Keep your king safe and bring all your pieces out. Once he’s past move eight, he’ll have to think for himself. You’re already used to that.'),
      S('hero', 'neutral', '(I put the wooden horse down next to the board.) You don’t have to show me anything today, Caïssa. I’d like to do this one myself.')
    ] },

    ch7_after: { bg: 'tournament', music: 'triumph', lines: [
      S('hero', 'neutral', 'Checkmate.'),
      N('I said it so quietly that the judge had to come over and look. The whole hall had gone silent.'),
      S('marchetti', 'neutral', 'One question, Edmund. You say you wrote this opening. Why did you stop knowing what to do after move eight?'),
      S('edmund', 'angry', 'I worked eleven hours a day! For twenty years! He never worked at all! He would just walk past and SEE it!'),
      N('Then he heard what he’d said, in front of all those people. He sat down again slowly.'),
      S('edmund', 'sad', 'I only wanted to be the one they asked. Just once.'),
      S('hero', 'sad', 'He was your brother. He would have helped you, if you’d asked him.'),
      N('He didn’t answer. The judge picked up our evidence and told two police officers to go with him.'),
      S('cordelia', 'sad', 'I thought I’d feel glad. I don’t. He’s still my father.'),
      S('hero', 'sad', 'I know. You don’t have to feel glad.'),
      N('She held on to my hand, and Felix held on to hers.'),
      S('felix', 'neutral', 'Did you see the light at all? While you were playing?'),
      S('hero', 'happy', 'No. I forgot to look for it. I was too busy thinking.'),
      S('marchetti', 'happy', 'The judge is reopening your father’s case tonight. {name}, I think he’s coming home.')
    ] },

    // ------------------------------------------------------------ Epilogue

    ep_board: { bg: 'gates', music: 'calm', lines: [
      N('It took until May. The court said that my father had never cheated, and that they were sorry. The twins unscrewed the sign from his chair and threw it in the lake.'),
      N('I waited for him at the gates. He came up the road from the station with a suitcase in his hand.'),
      S('tobias', 'happy', 'I took the noon train. I seem to be twelve years late.'),
      N('I’d planned to say something. I just ran.'),
      S('marchetti', 'happy', 'Welcome back, Tobias. You still owe me a final.'),
      S('tobias', 'happy', 'Isolde! I’d love to. Could it wait until tomorrow? I promised someone a game first.'),
      D('lake'),
      N('We sat on the jetty with his old chess set between us. One of the knights was missing. He’d been using a cork instead.'),
      N('I took the wooden horse out of my pocket and put it on the empty square. It fitted perfectly.'),
      S('tobias', 'sad', 'There he is. All thirty-two.'),
      S('hero', 'happy', 'I’ve been reading your letters. I’m up to the year I was nine. You asked me if I like marmalade.'),
      S('tobias', 'happy', 'And do you?'),
      S('hero', 'happy', 'I do. I’m going to answer all of them. It might take me a while.'),
      N('We played until it was nearly dark. Then he moved a rook, and looked at the board, and groaned.'),
      S('tobias', 'surprised', 'Oh, no. That was a terrible move. I don’t suppose I could take it back?'),
      S('hero', 'happy', 'You can always take it back, Dad. Just tell me what you missed.')
    ] }
  };

  // ------------------------------------------------------------ Running order

  const s = (scene) => ({ scene });
  const l = (level) => ({ level });

  const chapters = [
    { id: 'prologue', act: 0, title: 'One move', place: 'Uncle Edmund’s house', steps: [
      s('pro_attic'), s('pro_visit'), l('p1'), s('pro_after')] },
    { id: 'ch1', act: 1, title: 'The new girl', place: 'Blackmere Academy', steps: [
      s('ch1_gates'), l('c1_rook'), l('c1_rookwalls'),
      s('ch1_father'), l('c1_bishop'),
      s('ch1_page19'), l('c1_bishopcolors'),
      s('ch1_corkboard'), l('c1_traps'),
      s('ch1_examday'), l('c1_exam'), s('ch1_after')] },
    { id: 'ch2', act: 2, title: 'A private letter', place: 'The corridors, after nine', steps: [
      s('ch2_letter'), l('c2_knight'),
      s('ch2_plan'), l('c2_walls'), l('c2_curfew'),
      s('ch2_felix'), l('c2_capture'), l('c2_door'), s('ch2_ledger')] },
    { id: 'ch3', act: 2, title: 'Dinner with the Baron', place: 'Otterlie Hall', steps: [
      s('ch3_squad'), l('c3_queen'), l('c3_pawn'), l('c3_undercover'),
      s('ch3_king'), l('c3_king'), l('c3_check'),
      s('ch3_menu'), l('c3_trade'),
      s('ch3_dinner'), l('c3_baron'), s('ch3_scoresheet')] },
    { id: 'ch4', act: 2, title: 'The Cheat’s Chair', place: 'The trophy room', steps: [
      s('ch4_corner'), l('c4_mate1'), l('c4_mate2'),
      s('ch4_chair'), l('c4_mate3'),
      s('ch4_stale'), l('c4_stalemate'), l('c4_ladder'),
      s('ch4_twins'), l('c4_twins'), s('ch4_receipt')] },
    { id: 'ch5', act: 2, title: 'Page nineteen', place: 'The library and the lake', steps: [
      s('ch5_fork'), l('c5_fork1'), l('c5_fork2'),
      s('ch5_leverage'), l('c5_pin1'), l('c5_pin2'),
      s('ch5_lecture'), l('c5_disc1'),
      s('ch5_quiet'), l('c5_silent'),
      s('ch5_cordelia'), l('c5_cordelia'), s('ch5_key')] },
    { id: 'ch6', act: 2, title: 'Not examined', place: 'The archive under the lake', steps: [
      s('ch6_castle'), l('c6_castle'), l('c6_opening'),
      s('ch6_archive'), l('c6_fog'), s('ch6_notebook'),
      s('ch6_prison'), l('c6_father1'), l('c6_father2'),
      s('ch6_felix'), l('c6_felix'), s('ch6_letter'),
      s('ch6_crane'), l('c6_crane'), s('ch6_after')] },
    { id: 'ch7', act: 3, title: 'Move nine', place: 'The Meridian Gala', steps: [
      s('ch7_challenge'), l('c7_warm'),
      s('ch7_lake'), l('c7_false'),
      s('ch7_lantern'), l('c7_final'), s('ch7_after')] },
    { id: 'epilogue', act: 3, title: 'Thirty-one pieces and a cork', place: 'The jetty', steps: [
      s('ep_board')] }
  ];

  const evidence = {
    article: { title: 'The newspaper cutting', text: 'Dated the sixteenth of June, twelve years ago. Dad arrived by the noon train on the fourteenth and won his semi-final that afternoon. The next morning, officials found a device hidden inside the seat of his chair.' },
    ledger: { title: 'Mr Crane’s payment book', text: 'Uncle Edmund (“E.V.”) pays Mr Crane every week to report on {name}. But the first payment is twelve years old, dated the twelfth of June: two thousand pounds, “for furniture”.' },
    scoresheet: { title: 'Dad’s last game', text: 'Played on the fourteenth of June. The hidden device kept suggesting moves, and Dad kept playing different, better ones. He wasn’t using it.' },
    chair: { title: 'The receipt for the chair', text: 'Thirteenth of June. The seat was opened and sewn up again, though nothing was wrong with it. Paid for by Mr Crane, the day before Dad arrived at Blackmere.' },
    notebook: { title: 'Dad’s notebook', text: 'Chess openings that Dad wrote for {name}, before the trial. Uncle Edmund’s famous book copies them word for word. Every one of them stops after move eight.' },
    letter: { title: 'Uncle Edmund’s letter', text: 'A copy of a letter to Mr Crane. In it Uncle Edmund admits to the device in the chair and to publishing the stolen notebook. Felix found it in his father’s desk.' }
  };

  const lore = [
    { id: 'l_stairs', title: 'A note on the kitchen door', cost: 1, chapter: 'prologue', who: 'felix',
      text: 'I saved you some cake from lunch. It’s behind the flour, where Father never looks. I also left you my old atlas, because you said you wanted to know where Dad’s letters would come from. Felix.' },
    { id: 'l_rules', title: 'Blackmere Academy: rules for new pupils', cost: 1, chapter: 'ch1',
      text: 'Lamps out at nine. No swimming in the lake after dark. Chess pieces must stay on the tables and not in your pockets. If two pupils disagree about something, they may settle it with a game, and they must shake hands afterwards.' },
    { id: 'l_marchetti', title: 'About Professor Marchetti', cost: 1, chapter: 'ch1', who: 'marchetti',
      text: 'She has taught here for thirty years and knows every pupil’s name. She drives much too fast. She once reached the final of a big championship, but it was never played. If you ask her about it, she changes the subject.' },
    { id: 'l_boiler', title: 'The dormitory boiler', cost: 1, chapter: 'ch1',
      text: 'The boiler next to my bed bangs all night. The caretaker came to look at it and said it’s perfectly healthy, just loud. I’ve named it Gerald. I sleep better now that it has a name.' },
    { id: 'l_crane', title: 'About Mr Crane', cost: 2, chapter: 'ch2', who: 'crane',
      text: 'Deputy Head for nineteen years. He eats lunch alone, at the same table, at the same time every day. The older pupils say he used to be friendly and used to run the chess club. Nobody knows why he stopped.' },
    { id: 'l_dream', title: 'The prefects’ night report', cost: 1, chapter: 'ch2', who: 'twins',
      text: 'Found Felix Vale out of bed. Walked him back. He told us about a dream he’d had, and it was so interesting that we sat on the stairs for an hour. We forgot to check the study corridor. Sorry. Castor and Pollux.' },
    { id: 'l_menu', title: 'Dinner at Baron Otterlie’s', cost: 1, chapter: 'ch3', who: 'baron',
      text: 'Tomato soup. Mushroom soup, in case anyone doesn’t like tomato. Roast chicken. Another roast chicken. Three kinds of potato. Apple pie, cherry pie and chocolate cake. Guests may take home as much as they can carry.' },
    { id: 'l_hugo', title: 'A letter home from Hugo, aged eleven', cost: 1, chapter: 'ch3',
      text: 'Dear Mum, there’s a new girl in the beginners’ class called {name}. She’s older than us but she doesn’t mind. She showed me how to use red string when I make a mistake. I made nine mistakes today and I understood all of them.' },
    { id: 'l_twins', title: 'About Castor and Pollux', cost: 2, chapter: 'ch4', who: 'twins',
      text: 'They’re identical, and they finish each other’s sentences. They’ve only ever had one serious argument, about who would sit next to the window. They solved it by swapping every day. Their grandfather made all the chairs in the hall.' },
    { id: 'l_chair', title: 'Flowers on the chair', cost: 2, chapter: 'ch4',
      text: 'Every year on the fourteenth of June, somebody leaves a bunch of violets on Tobias Vale’s chair. The twins know who it is. They’ve seen her do it. They’ve never told anyone, because they think she’d rather they didn’t.' },
    { id: 'l_cordelia', title: 'About Cordelia', cost: 2, chapter: 'ch5', who: 'cordelia',
      text: 'She gets up at five every morning to study. She’s rude when she’s nervous, and she’s nervous a lot. When my blanket fell off in the night she put it back. I was awake, but I didn’t say so.' },
    { id: 'l_reviews', title: 'Newspaper review of The Vale Method', cost: 1, chapter: 'ch5', who: 'edmund',
      text: '“A wonderful book, full of warmth. You can tell that the author loves explaining things to his child. When I met Mr Vale I was surprised to find him quite a cold man. Perhaps he is simply shy.”' },
    { id: 'l_felix', title: 'About Felix', cost: 2, chapter: 'ch6', who: 'felix',
      text: 'He can fall asleep anywhere. I used to tease him about it, and now I know why, I feel terrible. He says he’d like to write a book of his own one day. He doesn’t want it to be about chess.' },
    { id: 'l_dennis', title: 'A note from the prison guard', cost: 2, chapter: 'ch6', who: 'tobias',
      text: 'Dear Miss, I couldn’t help hearing your dad’s second problem. I’ve been trying to solve it since Saturday. Please don’t tell me the answer. He’s a good man, and he talks about you all the time. Yours, Dennis.' },
    { id: 'l_ham', title: 'A message from the Baron', cost: 1, chapter: 'ch7', who: 'baron',
      text: 'Dear {name}, I’ve booked the hall and ordered sandwiches for four hundred people. I’ve also taken your father’s game down from my wall and put up a sign that says “Played honestly”. Good luck tomorrow. Eat a proper breakfast!' },
    { id: 'l_letter61', title: 'One of Dad’s letters', cost: 3, chapter: 'epilogue', who: 'tobias',
      text: '“Dear {name}, you’re nine now. I wonder if you like marmalade. This month’s problem has a knight in it, because I miss mine, and I hope you’re looking after him. There’s no hurry to answer. I’ll write again next month. Love, Dad.”' }
  ];

  const quips = {
    baron: {
      start: ['Sit down, sit down! I’ve been looking forward to this all day.', 'I should warn you, I like to capture things.', 'Off we go! White moves first, so that’s you.', 'Have you eaten? You can’t play chess on an empty stomach.'],
      capture: ['I’ll take that, thank you!', 'I can never resist.', 'Another one for me!', 'You left it there, so I took it!'],
      hurt: ['Oh no, I needed that one!', 'I didn’t see that coming at all.', 'Goodness, you’re good at this.', 'I was very fond of that piece.'],
      check: ['Check! That means your king’s in danger, my dear.', 'Check! Look after your king.', 'Aha, check!', 'I’m attacking your king! How exciting!'],
      win: ['I won! Do let’s play again.', 'Bad luck, my dear. You had some lovely ideas.', 'You nearly had me there. Another game?', 'Have a biscuit, and then we’ll try again.'],
      lose: ['Beaten! And I enjoyed every minute of it.', 'I was so busy capturing things that I forgot to look.', 'Well played! You really made me think.', 'I walked right into that, didn’t I?']
    },
    twins: {
      start: ['“Good luck!” “We mean it.”', '“You go first—” “—because you’re White.”', '“We’ve been practising.” “Every evening.”', '“Ready?” “We are.”'],
      capture: ['“We’ll take that one.” “Sorry!”', '“Got it.” “Nice move, Pollux.”', '“That one wasn’t protected.” “We checked.”', '“One for us.”'],
      hurt: ['“Oh no.” “I didn’t see that.” “Neither did I.”', '“That was a good move.” “A really good move.”', '“Ouch.”', '“We should have moved that one.” “I know.”'],
      check: ['“Check!” “Your king’s under attack.”', '“Check.” “Take your time.”', '“That’s check—” “—from the rook.”', '“Careful—” “—your king’s in check.”'],
      win: ['“We won!” “That was close, though.”', '“Do you want to try again?” “We’d like to.”', '“Good game.” “Really good game.”', '“You nearly had us.” “Twice.”'],
      lose: ['“You beat us!” “Both of us!”', '“That was brilliant.” “Can you show us how you did it?”', '“Well played.” “We mean it.”', '“Wait until Grandad hears about this.”']
    },
    cordelia: {
      start: ['I’m not going to go easy on you.', 'Let’s get started.', 'I’ve prepared for this. I hope you have too.', 'Take it seriously, please. I am.'],
      capture: ['That one wasn’t protected.', 'You need to watch your pieces.', 'I’m taking that.', 'I saw that two moves ago.'],
      hurt: ['I didn’t see that.', 'That isn’t in the book.', 'All right. That was a good move.', 'I should have protected that one.'],
      check: ['Check. What are you going to do?', 'Check. Look after your king.', 'Check. You left him open.', 'I’m attacking your king. Check.'],
      win: ['I won. You played better than I expected, though.', 'Get your king to safety sooner next time.', 'That was hard work. Do you want to play again?', 'You made me think. Not many people do.'],
      lose: ['You beat me. I need a minute.', 'That was good. I mean it.', 'Can you show me where I went wrong?', 'Well played, {name}.']
    },
    felix: {
      start: ['Take as long as you like. I’m in no hurry.', 'I’ve been looking forward to this.', 'Good luck. Just enjoy it.', 'You’re White, so you go first.'],
      capture: ['Sorry! I have to take that one.', 'That one was unprotected. Watch out for those.', 'I’ll take this, if you don’t mind.', 'I felt a bit bad about that.'],
      hurt: ['Oh, nice! I didn’t see that.', 'That’s exactly what I’d have done.', 'Good move. You’re really getting it.', 'I left that one hanging, didn’t I?'],
      check: ['Check. That means your king’s under attack.', 'Check. Take your time.', 'Careful, that’s check.', 'Check. Can you move, block or capture?'],
      win: ['That was close. Shall we look at where it changed?', 'You played really well. Want another go?', 'I’ve made that same mistake lots of times.', 'Good game. You had me worried.'],
      lose: ['You won! I’m so pleased.', 'That’s checkmate. That was brilliant, {name}.', 'I’ve never been so happy to lose.', 'You didn’t need my help at all.']
    },
    crane: {
      start: ['Let us begin. Please do not rush me.', 'I shall be careful. I always am.', 'It is your move, Miss Vale.', 'I have not played for a long time.'],
      capture: ['I shall take that.', 'You were careless with that piece.', 'I prefer to keep what I have. But I will take that.', 'Thank you. I had been waiting for that.'],
      hurt: ['I thought that piece was safe.', 'I did not expect that.', 'You see more than I thought you would.', 'I should have moved it sooner.'],
      check: ['Check, Miss Vale.', 'Your king is under attack.', 'That is check. Please respond.', 'Check. I did not expect to say that.'],
      win: ['You were too impatient, I think.', 'I have won. I am not sure that I am glad.', 'You may try again, if you wish.', 'You came close, Miss Vale.'],
      lose: ['It is over, then. Perhaps that is for the best.', 'You play very much like your father.', 'I waited too long. I usually do.', 'Well played, Miss Vale.']
    },
    edmund: {
      start: ['I have played this opening a thousand times.', 'Let’s not make this take too long, {name}.', 'You really don’t have to do this, you know.', 'Everyone is watching. Do try your best.'],
      capture: ['You should have protected that.', 'That was a mistake, my dear.', 'You see? It’s harder than it looks.', 'I’ll take that.'],
      hurt: ['Where did you learn to do that?', 'That isn’t supposed to happen.', 'I... didn’t see that.', 'Let me think. Everyone be quiet, please.'],
      check: ['Check. You left your king open.', 'Check. Are you sure you want to go on?', 'Your king is under attack, {name}.', 'Check, my dear.'],
      win: ['There. Now we can all go home.', 'You did well, for a beginner.', 'I told you it would be too hard.', 'I’m sorry it had to end this way.'],
      lose: ['No. That can’t be right.', 'You looked just like him when you played that.', 'I didn’t know what came next.', 'He would have seen that, too.']
    }
  };

  globalThis.Story = { chapters, scenes, evidence, lore, quips };
})();
