import {
  validateEmail,
  validateFullName,
  validatePassword,
  formatCardNumber,
  formatExpiry,
  validateCardDetails
} from '../services/validation';

describe('validation unit tests', () => {
  test('accepts genuine email providers and rejects fake domains like @huiec.com', () => {
    // Arrange & Act
    const gmail = validateEmail('sarah@gmail.com');
    const yahoo = validateEmail('ahmed@yahoo.com');
    const outlook = validateEmail('student@outlook.com');
    const fakeDomain = validateEmail('user@huiec.com');
    const invalidFormat = validateEmail('not-an-email');

    // Assert
    expect(gmail).toBe('');
    expect(yahoo).toBe('');
    expect(outlook).toBe('');
    expect(fakeDomain).toMatch(/valid email provider/i);
    expect(invalidFormat).toMatch(/valid email format/i);
  });

  test('validates full name and registration password strength', () => {
    // Arrange & Act
    const validName = validateFullName('Alex Morgan');
    const numericName = validateFullName('12345');
    const validPass = validatePassword('Pass123', true);
    const weakPass = validatePassword('abcdef', true);

    // Assert
    expect(validName).toBe('');
    expect(numericName).toMatch(/letters and spaces/i);
    expect(validPass).toBe('');
    expect(weakPass).toMatch(/letter and one number/i);
  });

  test('formats and validates card payment fields', () => {
    // Arrange
    const validCard = {
      cardName: 'Alex Morgan',
      cardNumber: '4242 4242 4242 4242',
      expiry: '09/29',
      cvv: '412',
      postcode: 'PL4 8AA'
    };
    const invalidCard = {
      cardName: '1',
      cardNumber: '1234',
      expiry: '13/20',
      cvv: '1',
      postcode: ''
    };

    // Act
    const formattedNum = formatCardNumber('4242424242424242');
    const formattedExp = formatExpiry('0929');
    const ok = validateCardDetails(validCard);
    const bad = validateCardDetails(invalidCard);

    // Assert
    expect(formattedNum).toBe('4242 4242 4242 4242');
    expect(formattedExp).toBe('09/29');
    expect(Object.keys(ok)).toHaveLength(0);
    expect(bad.cardName).toBeDefined();
    expect(bad.cardNumber).toBeDefined();
    expect(bad.expiry).toBeDefined();
    expect(bad.cvv).toBeDefined();
    expect(bad.postcode).toBeDefined();
  });

  test('rejects empty email and past card expiry dates', () => {
    // Arrange
    const expiredCard = {
      cardName: 'Alex Morgan',
      cardNumber: '4242 4242 4242 4242',
      expiry: '01/20',
      cvv: '412',
      postcode: 'PL4 8AA'
    };

    // Act
    const emptyEmailError = validateEmail('   ');
    const cardErrors = validateCardDetails(expiredCard);

    // Assert
    expect(emptyEmailError).not.toBe('');
    expect(cardErrors.expiry).toBeDefined();
  });
});
