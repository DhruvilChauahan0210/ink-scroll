/*! Hershey fonts: originally created by Dr. A. V. Hershey while working at the
 U. S. National Bureau of Standards. The format of the font data in this
 distribution was originally created by James Hurt, Cognition, Inc., 900
 Technology Park Drive, Billerica, MA 01821 (mit-eddie!ci-dandelion!hurt). */

/**
 * `svg-scroll-draw/write/fonts/serif`: Hershey's Times roman, a serif print, ASCII 32–126, for
 * `svg-scroll-draw/write`. Import it and pass it as the `font`:
 *
 *   import { scrollWrite } from 'svg-scroll-draw/write';
 *   import { serif } from 'svg-scroll-draw/write/fonts/serif';
 *   scrollWrite('#title', { font: serif });
 *
 * An entry of its own, so the face costs only the page that loads it.
 *
 * Source: the hershey-fonts repository by Kamal Mostafa,
 * https://github.com/kamalmostafa/hershey-fonts (master, fetched once on
 * 2026-12-14), file hershey-fonts/timesr.jhf. Nothing is fetched at run time: this
 * file is the data. The Hershey fonts are in the public domain; the licence
 * and its acknowledgements are in ../hershey.ts, and the `/*!` comment above
 * is kept by the minifier so it ships with the built data.
 *
 * Format and changes as ../hershey.ts: 95 strings from space (32) to tilde
 * (126), each the left and right edges then the pen's points, a coordinate its
 * char code minus 82, " R" lifting the pen. The DEL glyph is left out, and a
 * stroke that only thickens another, every one of its points within a unit of
 * a longer stroke of the same glyph, is taken out (110 strokes), so a
 * glyph draws each line once. The converter is not in the repository.
 */
import type { WriteFace } from '../index';

export const serif: WriteFace = {
  glyphs: [
    "JZ", // space
    "MWRFQHRTSHRF RRYQZR[SZRY", // !
    "I[NFMGMM RNFOGMM RWFVGVM RWFXGVM", // "
    "H]SBLb RYBRb RLOZO RKUYU", // #
    "H\\PBP_ RTBT_ RXIWJXKYJYIWGTFPFMGKIKKLMMNOOUQWRYT RKKMMONUPWQXRYTYXWZT[P[MZKXKWLVMWLX", // $
    "F^[FI[ RNFPHPJOLMMKMIKIIJGLFNFPGSHVHYG[F RWTUUTWTYV[X[ZZ[X[VYTWT", // %
    "F_[NZO[P\\O\\N[MZMYNXPVUTXRZP[M[JZIXIUJSPORMSKSIRGPFNGMIMKNNPQUXWZZ[[[\\Z\\Y", // &
    "NVSFQM", // '
    "KYVBTDRGPKOPOTPYR]T`Vb", // (
    "KYNBPDRGTKUPUTTYR]P`Nb", // )
    "JZRLRX RMOWU RWOMU", // *
    "E_RIR[ RIR[R", // +
    "NVSWRXQWRVSWSYQ[", // ,
    "E_IR[R", // -
    "NVRVQWRXSWRV", // .
    "G][BIb", // /
    "H\\QFNGLJKOKRLWNZQ[S[VZXWYRYOXJVGSFQF", // 0
    "H\\NJPISFS[ RN[W[", // 1
    "H\\LJMKLLKKKJLHMGPFTFWGXHYJYLXNUPPRNSLUKXK[ RKYLXNXSZVZXYYX RNXS[W[XZYXYV", // 2
    "H\\LJMKLLKKKJLHMGPFTFWGXIXLWNTOQO RTOVPXRYTYWXYWZT[P[MZLYKWKVLUMVLW", // 3
    "H\\UFU[ RUFJUZU RQ[X[", // 4
    "H\\MFKP RKPMNPMSMVNXPYSYUXXVZS[P[MZLYKWKVLUMVLW RMGRGWF", // 5
    "H\\WIVJWKXJXIWGUFRFOGMILKKOKULXNZQ[S[VZXXYUYTXQVOSNRNOOMQLT", // 6
    "H\\KFKL RKJLHNFPFUIWIXHYF RYFYIXLTQSSRVR[", // 7
    "H\\PFMGLILLMNPOTOWNXLXIWGTFPF RPOMPLQKSKWLYMZP[T[WZXYYWYSXQWPTO", // 8
    "H\\XMWPURRSQSNRLPKMKLLINGQFSFVGXIYLYRXVWXUZR[O[MZLXLWMVNWMX", // 9
    "NVROQPRQSPRO RRVQWRXSWRV", // :
    "NVROQPRQSPRO RSWRXQWRVSWSYQ[", // ;
    "F^ZIJRZ[", // <
    "E_IO[O RIU[U", // =
    "F^JIZRJ[", // >
    "I[MJNKMLLKLJMHNGPFSFVGWHXJXLWNVORQRT RRYQZR[SZRY", // ?
    "E`WNVLTKQKOLNMMPMSNUPVSVUUVS RWKVSVUXVZV\\T]Q]O\\L[JYHWGTFQFNGLHJJILHOHRIUJWLYNZQ[T[WZYYZX", // @
    "H\\RFK[ RRFY[ RMUVU RI[O[ RU[[[", // A
    "G]LFL[ RIFUFXGYHZJZLYNXOUP RMPUPXQYRZTZWYYXZU[I[", // B
    "G\\XIYLYFXIVGSFQFNGLIKKJNJSKVLXNZQ[S[VZXXYV", // C
    "G]LFL[ RIFSFVGXIYKZNZSYVXXVZS[I[", // D
    "G\\LFL[ RSLST RIFYFYLXF RMPSP RI[Y[YUX[", // E
    "G[LFL[ RSLST RIFYFYLXF RMPSP RI[P[", // F
    "G^XIYLYFXIVGSFQFNGLIKKJNJSKVLXNZQ[S[VZXX RXSX[ RUS\\S", // G
    "F^KFK[ RXFX[ RHFOF RUF\\F RLPXP RH[O[ RU[\\[", // H
    "MXRFR[ ROFVF RO[V[", // I
    "KZUFUWTZR[P[NZMXMVNUOVNW RQFXF", // J
    "F\\KFK[ RYFLS RQOY[ RHFOF RUF[F RH[O[ RU[[[", // K
    "I[NFN[ RKFRF RK[Z[ZUY[", // L
    "F_KFK[ RKFR[ RYFR[ RYFY[ RHFLF RYF]F RH[N[ RV[][", // M
    "G^LFL[ RMFYY RMHY[ RYFY[ RIFMF RVF\\F RI[O[", // N
    "G]QFNGLIKKJOJRKVLXNZQ[S[VZXXYVZRZOYKXIVGSFQF", // O
    "G]LFL[ RIFUFXGYHZJZMYOXPUQMQ RI[P[", // P
    "G]QFNGLIKKJOJRKVLXNZQ[S[VZXXYVZRZOYKXIVGSFQF RNYNXOVQURUTVUXV_W`Y`Z^Z] RUXV\\W^X_Y_Z^", // Q
    "G]LFL[ RIFUFXGYHZJZLYNXOUPMP RI[P[ RRPTQURXYYZZZ[Y RTQUSWZX[Z[[Y[X", // R
    "H\\XIYFYLXIVGSFPFMGKIKKLMMNOOUQWRYT RKKMMONUPWQXRYTYXWZT[Q[NZLXKUK[LX", // S
    "I\\RFR[ RLFKLKFZFZLYF RO[V[", // T
    "F^KFKULXNZQ[S[VZXXYUYF RHFOF RVF\\F", // U
    "H\\KFR[ RYFR[ RIFOF RUF[F", // V
    "F^JFN[ RRFN[ RRFV[ RZFV[ RGFNF RWF]F", // W
    "H\\KFX[ RYFK[ RIFOF RUF[F RI[O[ RU[[[", // X
    "H]KFRQR[ RZFSQ RIFOF RVF\\F RO[V[", // Y
    "H\\XFK[ RLFKLKFYF RK[Y[YUX[", // Z
    "KYOBOb ROBVB RObVb", // [
    "KYKFY^", // \
    "KYTBTb RNBUB RNbUb", // ]
    "G]JTROZT", // ^
    "H\\Hb\\b", // _
    "LXPFOGUL", // `
    "I]NONPMPMONNPMTMVNWOXQXXYZZ[ RWQVRPSMTLVLXMZP[S[UZWX", // a
    "G\\LFL[ RMPONQMSMVNXPYSYUXXVZS[Q[OZMX RIFMF", // b
    "H[WPVQWRXQXPVNTMQMNNLPKSKULXNZQ[S[VZXX", // c
    "H]WFW[ RWPUNSMQMNNLPKSKULXNZQ[S[UZWX RTFXF RW[[[", // d
    "H[LSXSXQWOVNTMQMNNLPKSKULXNZQ[S[VZXX", // e
    "KXUGTHUIVHVGUFSFQGPIP[ RMMUM RM[T[", // f
    "I\\QMONNOMQMSNUOVQWSWUVVUWSWQVOUNSMQM RVOWNYMYNWN RNUMVLXLYM[P\\U\\X]Y^ RLYMZP[U[X\\Y^Y_XaUbObLaK_K^L\\O[", // g
    "G]LFL[ RMPONRMTMWNXPX[ RIFMF RI[P[ RT[[[", // h
    "MXRFQGRHSGRF RRMR[ ROMSM RO[V[", // i
    "MXSFRGSHTGSF RTMT_SaQbObNaN`O_P`Oa RPMTM", // j
    "G\\LFL[ RWMMW RRSX[ RIFMF RTMZM RI[P[ RT[Z[", // k
    "MXRFR[ ROFSF RO[V[", // l
    "BcGMG[ RHPJNMMOMRNSPS[ RSPUNXMZM]N^P^[ RDMHM RD[K[ RO[V[ RZ[a[", // m
    "G]LML[ RMPONRMTMWNXPX[ RIMMM RI[P[ RT[[[", // n
    "H\\QMNNLPKSKULXNZQ[S[VZXXYUYSXPVNSMQM", // o
    "G\\LMLb RMPONQMSMVNXPYSYUXXVZS[Q[OZMX RIMMM RIbPb", // p
    "H\\WMWb RWPUNSMQMNNLPKSKULXNZQ[S[UZWX RTb[b", // q
    "IZNMN[ ROSPPRNTMWMXNXOWPVOWN RKMOM RK[R[", // r
    "J[WOXMXQWOVNTMPMNNMOMQNRPSUUWVXW RMPNQPRUTWUXVXYWZU[Q[OZNYMWM[NY", // s
    "KZPFPWQZS[U[WZXX RMMUM", // t
    "G]LMLXMZP[R[UZWX RWMW[ RIMMM RTMXM RW[[[", // u
    "I[LMR[ RXMR[ RJMPM RTMZM", // v
    "F^JMN[ RRMN[ RRMV[ RZMV[ RGMNM RWM]M", // w
    "H\\LMW[ RXML[ RJMPM RTMZM RJ[P[ RT[Z[", // x
    "H[LMR[ RXMR[P_NaLbKbJaK`La RJMPM RTMZM", // y
    "I[WML[ RMMLQLMXM RL[X[XWW[", // z
    "KYTBRCQDPFPHQJRKSMSOQQ RRCQEQGRISJTLTNSPORSTTVTXSZR[Q]Q_Ra RQSSUSWRYQZP\\P^Q`RaTb", // {
    "NVRBRb", // |
    "KYPBRCSDTFTHSJRKQMQOSQ RRCSESGRIQJPLPNQPURQTPVPXQZR[S]S_Ra RSSQUQWRYSZT\\T^S`RaPb", // }
    "F^IUISJPLONOPPTSVTXTZS[Q RISJQLPNPPQTTVUXUZT[Q[O", // ~
  ],
};
