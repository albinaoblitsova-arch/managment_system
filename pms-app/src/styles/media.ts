const touchQuery = '(hover: none) and (pointer: coarse)';
const touch = (content: string) => `
    @media ${touchQuery} {
        ${content};
    }
`;

const noTouchQuery = '(hover: hover) and (pointer: fine)';
const noTouch = (content: string) => `
    @media ${noTouchQuery} {
        ${content};
    }
`;

const noTouchFontSize = (size: string) => `
  font-size: 1rem;
  ${noTouch(`font-size: ${size}`)}
`;

export const media = {
    touchQuery,
    touch,
    noTouchQuery,
    noTouch,
    noTouchFontSize,
};
