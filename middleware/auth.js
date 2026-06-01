// header.payload.signature

import jwt from 'jsonwebtoken';
const SECRECT_KEY=process.env.JWT_SECRECT;

function authentication(req, res, next){
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if(!token){
        return res.status(401).json({error: "Access token missing. Authentication required"});
    }
    // 2. Verify the token (using claims options from your snippet)
    const verificationOptions = {
        issuer: 'urn:my-backend',
        audience: 'urn:my-frontend'
    };

    jwt.verify(token, SECRECT_KEY , verificationOptions , (err,decoded)=>{
        if(err){
            return res.status(403).json({error:`Invalid or expired tokens: ${err.message}`});
        }
        // if there is token perfect then we can attach the decoded data to it ;
        req.user = decoded;

        // move to the next function()
        next();
    })
}

module.exports = authentication;