function splitMessage(msg, limit = 2000) {
    if (msg.length <= limit) return [msg];
    const chunks = msg.split("\n");
    const fin = [];
    let len = 0;
    let scratch = "";
    
    while (chunks.length) {
        const chunk = chunks.shift();
        const nlen = chunk.length;
        if (nlen + 1 > limit) throw new Error("Too big to split");
        if (nlen + len + 1 > limit) { // 1 for newline
            fin.push(scratch);
            len = nlen;
            scratch = chunk
        } else {
            if (len !== 0) {
                scratch += "\n";
                len += 1;
            }
            scratch += chunk;
            len += nlen;
        }
    }
    if (len) fin.push(scratch)
    return fin;
}

export {
    splitMessage,
}
