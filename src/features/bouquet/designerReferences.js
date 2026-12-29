// Referencias visuales, no un inventario de complementos o regalos.
// Las referencias propias conservan sus URL de entrega del catálogo.
const catalog=(id,alt)=>({src:`https://res.cloudinary.com/x58pjxwa/image/upload/c_limit,w_640,q_auto,f_auto/${id}.webp`,alt,source:'https://anthalis.pages.dev/colecciones',credit:'Anthalis · '+id})
const pexels=(id,alt,author,slug)=>({src:`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&w=640`,alt,source:`https://www.pexels.com/photo/${slug}-${id}/`,credit:author+' · Pexels (licencia Pexels)'})
export const designerReferences={
  round:pexels(19238272,'Ramo circular de rosas blancas y rosadas','walter Cordero','wedding-roses-bouquet'),
  front:pexels(31870265,'Ramo de flores variadas presentado hacia el frente','Samuel Rodriguez','elegant-mixed-flower-bouquet-with-pink-ribbon'),
  phrase:catalog('princesa-pg1-50','Referencia de cinta con frase sobre un ramo'),
  crown:catalog('princesa-pg1-40','Referencia de corona decorativa en un ramo'),
  butterflies:catalog('princesa-pg1-40','Referencia de mariposas decorativas en un ramo'),
  chocolateIntegrated:catalog('detalles-d3','Referencia de un chocolate integrado entre las flores'),
  chocolateSeparate:{src:'https://upload.wikimedia.org/wikipedia/commons/5/53/ChocolateBox.JPG',alt:'Caja de chocolates por separado',source:'https://commons.wikimedia.org/wiki/File:ChocolateBox.JPG',credit:'Vicki Nunn · Dominio público'},
  teddyIntegrated:catalog('princesa-pm4','Referencia de peluche integrado en un ramo'),
  teddySeparate:pexels(5786759,'Peluche marrón sentado para acompañar por separado','Nothing Ahead','brown-bear-plush-toy-on-white-surface'),
}
