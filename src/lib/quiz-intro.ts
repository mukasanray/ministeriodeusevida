// Quiz introdutório: 12 perguntas fáceis e originais, independentes do banco
// de 100 perguntas. Esta etapa é uma amostra da experiência: não pontua, não
// gera medalha e não entra no ranking do quiz completo.

import type { QuizQuestion } from './quiz-questions';

export const INTRO_QUIZ_QUESTIONS: QuizQuestion[] = [
  { level: 'facil', question: 'Quem era o irmão de Moisés que o ajudava a falar com o povo?', options: ['Arão', 'Josué', 'Calebe', 'Gideão'], answer: 0, explanation: 'Arão, irmão de Moisés, falava em seu lugar diante do povo e do faraó (Êxodo 4:14-16).' },
  { level: 'facil', question: 'Qual foi o nome do filho que Deus prometeu a Abraão e Sara?', options: ['Ismael', 'Isaque', 'Jacó', 'Esaú'], answer: 1, explanation: 'Isaque foi o filho da promessa, nascido quando Abraão e Sara já eram idosos (Gênesis 21).' },
  { level: 'facil', question: 'Quem escolheu ficar com sua sogra Noemi, dizendo: “O teu povo será o meu povo”?', options: ['Sara', 'Rebeca', 'Rute', 'Raquel'], answer: 2, explanation: 'Rute permaneceu fiel a Noemi e ao Deus de Israel, e sua história é um exemplo de lealdade (Rute 1).' },
  { level: 'facil', question: 'Quem foi tirado da prisão para explicar os sonhos do faraó sobre as sete vacas?', options: ['Moisés', 'José', 'Daniel', 'Davi'], answer: 1, explanation: 'Deus deu a José a interpretação dos sonhos, e ele ajudou o Egito a se preparar para a fome (Gênesis 41).' },
  { level: 'facil', question: 'Qual apóstolo era pescador e andou sobre as águas em direção a Jesus?', options: ['Pedro', 'João', 'Tiago', 'André'], answer: 0, explanation: 'Pedro saiu do barco e andou sobre as águas enquanto manteve os olhos em Jesus (Mateus 14).' },
  { level: 'facil', question: 'Qual rainha arriscou a própria vida para salvar o povo judeu?', options: ['Ester', 'Débora', 'Jael', 'Abigail'], answer: 0, explanation: 'A rainha Ester intercedeu pelo seu povo diante do rei, com coragem e jejum (Ester 4).' },
  { level: 'facil', question: 'Quantos dias Jesus jejuou no deserto antes de começar o seu ministério?', options: ['Sete dias', 'Doze dias', 'Quarenta dias', 'Três dias'], answer: 2, explanation: 'Jesus jejuou quarenta dias e venceu todas as tentações com a Palavra de Deus (Mateus 4).' },
  { level: 'facil', question: 'Quem subiu em uma árvore para conseguir ver Jesus passar?', options: ['Nicodemos', 'Zaqueu', 'Bartimeu', 'Lázaro'], answer: 1, explanation: 'Zaqueu, que era baixinho, subiu em um sicômoro — e Jesus foi à sua casa (Lucas 19).' },
  { level: 'facil', question: 'Qual profeta foi levado ao céu em um redemoinho, sem passar pela morte?', options: ['Eliseu', 'Isaías', 'Elias', 'Jonas'], answer: 2, explanation: 'Elias foi arrebatado ao céu em um redemoinho, diante de Eliseu (2 Reis 2).' },
  { level: 'facil', question: 'Qual sacerdote ficou sem falar até o nascimento do seu filho, João Batista?', options: ['Zacarias', 'José', 'Simeão', 'Ananias'], answer: 0, explanation: 'Zacarias duvidou do anjo e ficou mudo até João nascer; então louvou a Deus (Lucas 1).' },
  { level: 'facil', question: 'O que aconteceu quando Jesus saiu da água no seu batismo?', options: ['Começou a chover', 'Os céus se abriram e o Espírito desceu como pomba', 'O mar se abriu', 'A terra tremeu'], answer: 1, explanation: 'No batismo de Jesus, os céus se abriram e uma voz disse: “Este é o meu Filho amado” (Mateus 3).' },
  { level: 'facil', question: 'Qual é o último livro da Bíblia?', options: ['Malaquias', 'Judas', 'Apocalipse', 'Hebreus'], answer: 2, explanation: 'Apocalipse, escrito pelo apóstolo João, encerra a Bíblia com a esperança da volta de Jesus.' },
];

export const INTRO_QUIZ_TOTAL = INTRO_QUIZ_QUESTIONS.length;
