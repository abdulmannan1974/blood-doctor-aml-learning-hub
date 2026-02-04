(function () {
  const quizBlocks = document.querySelectorAll('[data-quiz], [data-emq]');
  if (!quizBlocks.length) return;

  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const shuffleQuestionsAndOptions = (block) => {
    const questions = Array.from(block.querySelectorAll('.question'));
    const anchor = block.querySelector('.quiz-actions');
    const insertBeforeNode = anchor || block.querySelector('.remark') || null;
    const shuffled = shuffle([...questions]);
    shuffled.forEach((q) => {
      if (insertBeforeNode) {
        block.insertBefore(q, insertBeforeNode);
      } else {
        block.appendChild(q);
      }
    });
    shuffled.forEach((q) => {
      const options = Array.from(q.querySelectorAll('button[data-option]'));
      const optionsWrap = q.querySelector('.options');
      if (!optionsWrap) return;
      shuffle(options).forEach((btn) => optionsWrap.appendChild(btn));
    });

    // Renumber questions after shuffle
    shuffled.forEach((q, idx) => {
      const p = q.querySelector('p');
      if (!p) return;
      if (block.hasAttribute('data-emq')) {
        p.textContent = p.textContent.replace(/^EMQ\\s+\\d+\\./, `EMQ ${idx + 1}.`);
      } else {
        p.textContent = p.textContent.replace(/^\\d+\\./, `${idx + 1}.`);
      }
    });
  };

  const getRemark = (percent, label) => {
    const base = `Dr Abdul Mannan: `;
    if (percent === 100) {
      return `${base}You are AML Master. Your ${label} performance is flawless. Keep challenging yourself with advanced molecular and MRD nuances.`;
    }
    if (percent > 90) {
      return `${base}Gold medal performance. You are thinking like a consultant. Refine rare cytogenetic entities and clonal evolution patterns for even sharper accuracy.`;
    }
    if (percent > 80) {
      return `${base}Trophy performance. Excellent core knowledge. Tighten details around risk stratification modifiers and MRD timing to move into top-tier scores.`;
    }
    if (percent >= 70) {
      return `${base}Pass. Strong progress. Focus your next revision on cytogenetics, gene-gene interactions, and treatment selection in unfit patients.`;
    }
    return `${base}Keep going — you are building a solid foundation. Review molecular classes, ICC classification, and emergency complications (APML, leucostasis, DIC). Try a second pass and reattempt.`;
  };

  const updateOverallRemark = () => {
    const overall = document.querySelector('[data-overall]');
    if (!overall) return;
    const remarkEl = overall.querySelector('[data-overall-remark]');
    const blocks = Array.from(quizBlocks);
    const allChecked = blocks.every((b) => b.dataset.checked === 'true');
    if (!allChecked) {
      if (remarkEl) remarkEl.textContent = '';
      return;
    }
    const totals = blocks.map((b) => {
      const qs = Array.from(b.querySelectorAll('.question'));
      let score = 0;
      qs.forEach((q) => {
        const answer = q.getAttribute('data-answer');
        const selected = q.querySelector('button.selected');
        if (selected && selected.getAttribute('data-option') === answer) score += 1;
      });
      return { score, total: qs.length };
    });
    const totalScore = totals.reduce((acc, v) => acc + v.score, 0);
    const totalQuestions = totals.reduce((acc, v) => acc + v.total, 0);
    const percent = Math.round((totalScore / totalQuestions) * 100);
    const label = 'overall';
    if (remarkEl) remarkEl.textContent = `${getRemark(percent, label)} Overall score: ${totalScore}/${totalQuestions} (${percent}%).`;
  };

  quizBlocks.forEach((block) => {
    shuffleQuestionsAndOptions(block);
    const questions = Array.from(block.querySelectorAll('.question'));
    const scoreEl = block.querySelector('[data-score]');
    const checkBtn = block.querySelector('[data-check]');
    const resetBtn = block.querySelector('[data-reset]');
    const remarkEl = block.querySelector('[data-remark]');
    const label = block.hasAttribute('data-quiz') ? 'MCQ' : 'EMQ';

    questions.forEach((q) => {
      const options = q.querySelectorAll('button[data-option]');
      options.forEach((btn) => {
        btn.addEventListener('click', () => {
          options.forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });
    });

    const checkAnswers = () => {
      let score = 0;
      questions.forEach((q) => {
        const answer = q.getAttribute('data-answer');
        const options = Array.from(q.querySelectorAll('button[data-option]'));
        const selected = options.find((b) => b.classList.contains('selected'));
        options.forEach((b) => b.classList.remove('correct', 'wrong'));

        if (selected) {
          if (selected.getAttribute('data-option') === answer) {
            selected.classList.add('correct');
            score += 1;
          } else {
            selected.classList.add('wrong');
            const correctBtn = options.find((b) => b.getAttribute('data-option') === answer);
            if (correctBtn) correctBtn.classList.add('correct');
          }
        } else {
          const correctBtn = options.find((b) => b.getAttribute('data-option') === answer);
          if (correctBtn) correctBtn.classList.add('correct');
        }

        const explanation = q.querySelector('.explanation');
        if (explanation) explanation.style.display = 'block';
      });

      if (scoreEl) scoreEl.textContent = `Score: ${score}/${questions.length}`;
      const percent = Math.round((score / questions.length) * 100);
      if (remarkEl) remarkEl.textContent = `${getRemark(percent, label)} Score: ${score}/${questions.length} (${percent}%).`;
      block.dataset.checked = 'true';
      updateOverallRemark();
    };

    const resetQuiz = () => {
      questions.forEach((q) => {
        q.querySelectorAll('button[data-option]').forEach((b) => {
          b.classList.remove('selected', 'correct', 'wrong');
        });
        const explanation = q.querySelector('.explanation');
        if (explanation) explanation.style.display = 'none';
      });
      if (scoreEl) scoreEl.textContent = `Score: 0/${questions.length}`;
      if (remarkEl) remarkEl.textContent = '';
      block.dataset.checked = 'false';
      shuffleQuestionsAndOptions(block);
      updateOverallRemark();
    };

    if (checkBtn) checkBtn.addEventListener('click', checkAnswers);
    if (resetBtn) resetBtn.addEventListener('click', resetQuiz);
  });
})();
