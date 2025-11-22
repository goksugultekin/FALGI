const magic8ballResponses = {
  affirmative: [
    'It is certain',
    'It is decidedly so',
    'Without a doubt',
    'Yes, definitely',
    'You may rely on it',
    'As I see it, yes',
    'Most likely',
    'Outlook good',
    'Yes',
    'Signs point to yes',
  ],
  nonCommittal: [
    'Reply hazy, try again',
    'Ask again later',
    'Better not tell you now',
    'Cannot predict now',
    'Concentrate and ask again',
  ],
  negative: [
    'Don\'t count on it',
    'My reply is no',
    'My sources say no',
    'Outlook not so good',
    'Very doubtful',
  ],
};

export const getMagic8BallAnswer = (question: string) => {
  const allResponses = [
    ...magic8ballResponses.affirmative,
    ...magic8ballResponses.nonCommittal,
    ...magic8ballResponses.negative,
  ];

  const answer = allResponses[Math.floor(Math.random() * allResponses.length)];
  
  let category: 'affirmative' | 'nonCommittal' | 'negative';
  if (magic8ballResponses.affirmative.includes(answer)) {
    category = 'affirmative';
  } else if (magic8ballResponses.nonCommittal.includes(answer)) {
    category = 'nonCommittal';
  } else {
    category = 'negative';
  }

  return {
    question,
    answer,
    category,
    timestamp: new Date().toISOString(),
  };
};

