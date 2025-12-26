import nodemailer from 'nodemailer';

// Email transporter oluştur
// Production'da environment variable'lardan alınacak
const createTransporter = () => {
  // Gmail için örnek yapılandırma
  // Gerçek kullanımda environment variable'lardan alınmalı
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // App Password kullanılmalı
      }
    });
  }
  
  // SMTP için genel yapılandırma
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Onay emaili gönder
export const sendApprovalEmail = async (email, name) => {
  try {
    const transporter = createTransporter();
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@dijitaldestekhatti.com',
      to: email,
      subject: 'Gönüllü Başvurunuz Onaylandı - Dijital Destek Hattı',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Başvurunuz Onaylandı!</h1>
            </div>
            <div class="content">
              <h2>Merhaba ${name},</h2>
              <p>Gönüllü başvurunuz başarıyla onaylanmıştır!</p>
              <p>Artık <strong>Dijital Destek Hattı</strong> platformuna giriş yapabilir ve yaşlılara yardım etmeye başlayabilirsiniz.</p>
              <div style="text-align: center;">
                <a href="${frontendUrl}/volunteer/login" class="button">Giriş Yap</a>
              </div>
              <p>Giriş bilgileriniz:</p>
              <ul>
                <li>E-posta: ${email}</li>
                <li>Kayıt sırasında belirlediğiniz şifre</li>
              </ul>
              <p>Herhangi bir sorunuz olursa bizimle iletişime geçebilirsiniz.</p>
              <p>Teşekkürler,<br><strong>Dijital Destek Hattı Ekibi</strong></p>
            </div>
            <div class="footer">
              <p>Bu e-posta otomatik olarak gönderilmiştir. Lütfen yanıtlamayın.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Merhaba ${name},
        
        Gönüllü başvurunuz başarıyla onaylanmıştır!
        
        Artık Dijital Destek Hattı platformuna giriş yapabilir ve yaşlılara yardım etmeye başlayabilirsiniz.
        
        Giriş yapmak için: ${frontendUrl}/volunteer/login
        
        Giriş bilgileriniz:
        - E-posta: ${email}
        - Kayıt sırasında belirlediğiniz şifre
        
        Teşekkürler,
        Dijital Destek Hattı Ekibi
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Approval email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending approval email:', error);
    // Email gönderilemese bile hata fırlatma (sistem çalışmaya devam etsin)
    return { success: false, error: error.message };
  }
};

// Red emaili gönder (opsiyonel)
export const sendRejectionEmail = async (email, name, reason) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@dijitaldestekhatti.com',
      to: email,
      subject: 'Gönüllü Başvurunuz Hakkında - Dijital Destek Hattı',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 5px 5px; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Başvuru Sonucu</h1>
            </div>
            <div class="content">
              <h2>Merhaba ${name},</h2>
              <p>Gönüllü başvurunuz değerlendirilmiştir.</p>
              ${reason ? `<p><strong>Sebep:</strong> ${reason}</p>` : ''}
              <p>Daha sonra tekrar başvurabilirsiniz.</p>
              <p>Teşekkürler,<br><strong>Dijital Destek Hattı Ekibi</strong></p>
            </div>
            <div class="footer">
              <p>Bu e-posta otomatik olarak gönderilmiştir.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Rejection email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending rejection email:', error);
    return { success: false, error: error.message };
  }
};

