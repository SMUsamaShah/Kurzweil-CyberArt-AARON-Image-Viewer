import assert from 'node:assert/strict';

// Parse complete Lisp forms without dropping trailing input. Preserve the
// identity and coordinates printed at each observation of a mutable point.
export function forms(text) {
  const tokens=text.match(/\(|\)|"(?:\\.|[^"\\])*"|[^\s()]+/g) ?? [];
  const stack=[],result=[];
  for (const token of tokens) {
    if (token==='(') stack.push([]);
    else if (token===')') {
      assert(stack.length,'unmatched close');
      let item=stack.pop();
      if (item[0]===':PT') {
        assert.equal(item.length,6);
        const [,type,id,x,y,z]=item;
        assert(['ITRIPT','TRIPT','ITWOPT','TWOPT','IVISPT','VISPT'].includes(type));
        assert(Number.isSafeInteger(id) && id>=0);
        assert(Number.isFinite(x) && Number.isFinite(y));
        assert(z===':ABSENT' || Number.isFinite(z));
        item={type,id,x,y,z:z===':ABSENT'?null:z};
      }
      (stack.at(-1) ?? result).push(item);
    } else {
      const n=/^-?(?:\d+\.?\d*|\.\d+)(?:[defsl][+-]?\d+)?$/i.test(token);
      const value=token==='NIL'?null:token.startsWith('"')?JSON.parse(token):n
        ? (/[dD]/.test(token)?Number(token.replace(/[dD]/,'e')):
          /[.fFsSlL]/.test(token)?Math.fround(Number(token.replace(/[fFsSlL]/,'e'))):Number(token)) : token;
      (stack.at(-1) ?? result).push(value);
    }
  }
  assert.equal(stack.length,0,'unclosed form');
  return result;
}
