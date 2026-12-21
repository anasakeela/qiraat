# إدخال أوجه القراءات العشر (awjuh.json)

- المصدر الحالي: موسوعة القراءات nquran.com، صفحة كل آية:
  `https://www.nquran.com/ar/index.php?group=tb1&tpath=2&sorano=<السورة>&ayano=<الآية>`
- كل وجه يُدخل **مسودة** (`st:"draft"`) مع مصدره، ولا يُعتمد إلا من لوحة الإدارة بيد المشرف.
- الآية التي لا خلاف فيها: `verses["س:آ"]=[]` مع `nokhilaf["س:آ"]={src:[...]}`.
- طريقة الإضافة: اكتب ملف دفعة مثل `tools/b31.py` بالدوال في `tools/awjuh_lib.py`
  (g، SIL، SKT، HW، GHN، TA) ثم شغّل من جذر المستودع:
  `python3 tools/awjuh_add.py tools/bNN.py` — يضيف الآيات الجديدة فقط ولا يمس المعتمد.
- أرقام الكلمات من `quran.json` (تقسيم النص بالمسافة، يبدأ من 0).
- رموز الرواة: q w | b qn | d s | h z | sh hf | kh kd | ah dk | aw aj | rw rh | is id
- آخر آية مُدخلة: البقرة 32.
