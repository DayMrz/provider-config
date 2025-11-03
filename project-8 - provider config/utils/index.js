//this code is because the API recommends to use Base64 encoding for all responses to ensure that all special characters are handle correctly
//atob built-in global JS function, this is for decoding!!

//START code provided by gemini to handle the data provided by the database.
export const decodeText = (base64String) => {
  if (!base64String) return ''
  try {
    const decodedBase64 = atob(base64String)

    const doc = new DOMParser().parseFromString(decodedBase64, 'text/html')
    return doc.documentElement.textContent
  } catch (error) {
    console.error('Decoding error', error)
    return 'We have an error decoding here!!'
  }
}
//END code provided by gemini to handle the data provided by the database.

export const shuffleArray = (array) => {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i --) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]
  }
  return newArray
}