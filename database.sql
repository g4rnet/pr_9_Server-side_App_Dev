SET NAMES utf8;

DROP TABLE IF EXISTS `performance`;
DROP TABLE IF EXISTS `subjects`;
DROP TABLE IF EXISTS `students`;
DROP TABLE IF EXISTS `groups`;

CREATE TABLE `groups` (
    `id`   INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

CREATE TABLE `students` (
    `id`       INT NOT NULL AUTO_INCREMENT,
    `name`     VARCHAR(255) NOT NULL,
    `group_id` INT NOT NULL,
    PRIMARY KEY (`id`),
    KEY `group_id` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

CREATE TABLE `subjects` (
    `id`   INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

CREATE TABLE `performance` (
    `id`         INT NOT NULL AUTO_INCREMENT,
    `student_id` INT NOT NULL,
    `subject_id` INT NOT NULL,
    `grade`      TINYINT UNSIGNED NOT NULL,
    PRIMARY KEY (`id`),
    KEY `student_id` (`student_id`),
    KEY `subject_id` (`subject_id`),
    CONSTRAINT `performance_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT `performance_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

INSERT INTO `groups` (`id`, `name`) VALUES
    (1, 'РПЗ 23 1/9'),
    (2, 'РПЗ 23 2/9'),
    (3, 'РПЗ 24 1/9'),
    (4, 'РПЗ 24 2/9');

INSERT INTO `subjects` (`id`, `name`) VALUES
    (1, 'Математика'),
    (2, 'Фізика'),
    (3, 'Програмування'),
    (4, 'Англійська мова');
