export const createOtp =(user,{type,code,expireIn = 10})=>{
    const now = Date.now()

    //filter the OTPs for that user 
    user.OTP = user.otp.filter((otp) => {
        otp.type !== type || (!otp.used && otp.expiresIn < now)
        })

    // create a new otp 
    const newOtp = {
        type: type,
        code: code,
        expiresIn: now + expireIn * 60 * 1000,
        used: false
        }
    // push the otp to the user doc
    user.OTP.push(newOtp)
    return newOtp
        
}